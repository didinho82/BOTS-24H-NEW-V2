import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Play, RotateCw, Square, Trash2 } from "lucide-react";
import { deleteBot, getBot, getLogs, sendCommand } from "../lib/api";
import { formatUptime, isHeartbeatFresh } from "../lib/format";
import StatusBadge from "../components/StatusBadge";
import type { Bot, BotLog } from "../lib/types";

export default function BotDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [bot, setBot] = useState<Bot | null>(null);
  const [logs, setLogs] = useState<BotLog[]>([]);
  const [notFound, setNotFound] = useState(false);
  const logsEnd = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    if (!id) return;
    const [b, l] = await Promise.all([getBot(id), getLogs(id)]);
    if (!b) {
      setNotFound(true);
      return;
    }
    setBot(b);
    setLogs(l);
  }, [id]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 4000);
    return () => clearInterval(t);
  }, [refresh]);

  useEffect(() => {
    logsEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs.length]);

  if (notFound) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20 text-muted">
        Bot não encontrado. <Link to="/" className="text-primary">Voltar</Link>
      </div>
    );
  }
  if (!bot) return <div className="text-muted text-sm">Carregando...</div>;

  const effectiveStatus = isHeartbeatFresh(bot.last_heartbeat) ? bot.status : "offline";

  async function action(cmd: "start" | "stop" | "restart") {
    if (!id) return;
    await sendCommand(id, cmd);
    refresh();
  }

  async function remove() {
    if (!id) return;
    if (!confirm(`Excluir o bot "${bot?.name}"?`)) return;
    await deleteBot(id);
    navigate("/");
  }

  return (
    <div className="max-w-5xl mx-auto">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-white mb-6">
        <ArrowLeft size={15} /> Voltar
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-white">{bot.name}</h1>
          <StatusBadge status={effectiveStatus} />
        </div>
        <div className="flex items-center gap-2">
          {bot.desired_state === "running" ? (
            <>
              <Btn onClick={() => action("restart")}>
                <RotateCw size={15} /> Reiniciar
              </Btn>
              <Btn danger onClick={() => action("stop")}>
                <Square size={15} /> Parar
              </Btn>
            </>
          ) : (
            <Btn success onClick={() => action("start")}>
              <Play size={15} /> Iniciar
            </Btn>
          )}
          <Btn danger onClick={remove}>
            <Trash2 size={15} /> Excluir
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <Info label="Runtime" value={bot.runtime} />
        <Info label="Uptime" value={formatUptime(bot.uptime_seconds)} />
        <Info label="CPU" value={bot.cpu_percent != null ? `${bot.cpu_percent.toFixed(0)}%` : "—"} />
        <Info label="Memória" value={bot.memory_mb != null ? `${bot.memory_mb.toFixed(0)} MB` : "—"} />
      </div>

      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <div className="text-xs text-muted mb-1">Comando de inicialização</div>
        <code className="font-mono text-sm text-primary">{bot.start_command}</code>
        {bot.repo_url && (
          <div className="mt-3">
            <div className="text-xs text-muted mb-1">Repositório</div>
            <a href={bot.repo_url} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline">
              {bot.repo_url}
            </a>
          </div>
        )}
      </div>

      <h2 className="text-sm font-semibold text-white mb-3">Logs ao vivo</h2>
      <div className="bg-black/50 border border-border rounded-xl p-4 h-96 overflow-auto font-mono text-xs space-y-1">
        {logs.length === 0 ? (
          <span className="text-muted">Nenhum log ainda...</span>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex gap-3">
              <span className="text-muted shrink-0">
                {new Date(log.created_at).toLocaleTimeString("pt-BR")}
              </span>
              <span
                className={
                  log.level === "error"
                    ? "text-danger"
                    : log.level === "warn"
                      ? "text-warning"
                      : "text-slate-300"
                }
              >
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={logsEnd} />
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="text-xs text-muted mb-1">{label}</div>
      <div className="text-lg font-semibold text-white">{value}</div>
    </div>
  );
}

function Btn({
  children,
  onClick,
  danger,
  success,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  success?: boolean;
}) {
  const color = danger
    ? "border-danger/30 text-danger hover:bg-danger/10"
    : success
      ? "border-success/30 text-success hover:bg-success/10"
      : "border-border text-slate-300 hover:bg-border";
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 border px-3.5 py-2 rounded-lg text-sm transition-colors ${color}`}
    >
      {children}
    </button>
  );
}
