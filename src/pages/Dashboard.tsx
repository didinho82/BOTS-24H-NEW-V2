import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, Cpu, MemoryStick, Play, Plus, RotateCw, Square, Bot as BotIcon } from "lucide-react";
import { listBots, sendCommand } from "../lib/api";
import { formatUptime, isHeartbeatFresh } from "../lib/format";
import StatusBadge from "../components/StatusBadge";
import type { Bot } from "../lib/types";

export default function Dashboard() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    try {
      setBots(await listBots());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, []);

  async function action(botId: string, cmd: "start" | "stop" | "restart") {
    await sendCommand(botId, cmd);
    refresh();
  }

  const online = bots.filter((b) => b.status === "online" && isHeartbeatFresh(b.last_heartbeat)).length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-muted mt-1">Gerencie seus bots rodando 24/7</p>
        </div>
        <Link
          to="/bots/new"
          className="flex items-center gap-2 bg-primary text-background font-semibold px-4 py-2 rounded-lg text-sm hover:opacity-90"
        >
          <Plus size={16} /> Novo Bot
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard icon={BotIcon} label="Total de bots" value={String(bots.length)} />
        <StatCard icon={Activity} label="Online" value={String(online)} accent />
        <StatCard icon={Square} label="Parados" value={String(bots.length - online)} />
      </div>

      {error && (
        <div className="bg-danger/10 text-danger rounded-lg p-4 mb-6 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-muted text-sm">Carregando...</div>
      ) : bots.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-12 text-center">
          <BotIcon className="mx-auto text-muted mb-3" size={32} />
          <p className="text-slate-400 mb-1">Nenhum bot cadastrado ainda</p>
          <p className="text-sm text-muted">
            Clique em "Novo Bot" para adicionar seu primeiro bot.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bots.map((bot) => (
            <div
              key={bot.id}
              className="bg-card border border-border rounded-xl p-5 flex items-center gap-6"
            >
              <div className="flex-1 min-w-0">
                <Link to={`/bots/${bot.id}`} className="font-semibold text-white hover:text-primary">
                  {bot.name}
                </Link>
                <div className="text-xs text-muted mt-0.5 truncate">
                  {bot.description || bot.start_command}
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Cpu size={14} className="text-muted" />
                  {bot.cpu_percent != null ? `${bot.cpu_percent.toFixed(0)}%` : "—"}
                </span>
                <span className="flex items-center gap-1.5">
                  <MemoryStick size={14} className="text-muted" />
                  {bot.memory_mb != null ? `${bot.memory_mb.toFixed(0)} MB` : "—"}
                </span>
                <span className="w-16">{formatUptime(bot.uptime_seconds)}</span>
              </div>
              <StatusBadge status={isHeartbeatFresh(bot.last_heartbeat) ? bot.status : "offline"} />
              <div className="flex items-center gap-2">
                {bot.desired_state === "running" ? (
                  <>
                    <IconBtn title="Reiniciar" onClick={() => action(bot.id, "restart")}>
                      <RotateCw size={15} />
                    </IconBtn>
                    <IconBtn title="Parar" danger onClick={() => action(bot.id, "stop")}>
                      <Square size={15} />
                    </IconBtn>
                  </>
                ) : (
                  <IconBtn title="Iniciar" success onClick={() => action(bot.id, "start")}>
                    <Play size={15} />
                  </IconBtn>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof BotIcon;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
      <div className={`p-2.5 rounded-lg ${accent ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}>
        <Icon size={20} />
      </div>
      <div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  title,
  onClick,
  danger,
  success,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
  success?: boolean;
}) {
  const color = danger
    ? "text-danger hover:bg-danger/10"
    : success
      ? "text-success hover:bg-success/10"
      : "text-slate-400 hover:bg-border";
  return (
    <button title={title} onClick={onClick} className={`p-2 rounded-lg transition-colors ${color}`}>
      {children}
    </button>
  );
}
