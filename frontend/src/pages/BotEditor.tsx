import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import {
  ArrowLeft,
  KeyRound,
  Play,
  Save,
  Square,
  Terminal,
} from "lucide-react";

import { AppHeader } from "../components/AppHeader";
import { Button, Card, Field, Input, StatusBadge } from "../components/ui";
import { api, apiError } from "../lib/api";
import type { Bot, LogsResponse } from "../lib/types";

export default function BotEditor() {
  const { botId } = useParams();
  const navigate = useNavigate();
  const [bot, setBot] = useState<Bot | null>(null);
  const [script, setScript] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("stopped");
  const [hasToken, setHasToken] = useState(false);
  const [logs, setLogs] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null
  );
  const logRef = useRef<HTMLPreElement>(null);

  const loadBot = useCallback(async () => {
    const { data } = await api.get<Bot>(`/api/bots/${botId}`);
    setBot(data);
    setScript(data.script);
    setName(data.name);
    setDescription(data.description);
    setStatus(data.status);
    setHasToken(data.has_token);
  }, [botId]);

  useEffect(() => {
    loadBot().catch(() => navigate("/app"));
  }, [loadBot, navigate]);

  const loadLogs = useCallback(async () => {
    try {
      const { data } = await api.get<LogsResponse>(`/api/bots/${botId}/logs`);
      setLogs(data.logs);
      setStatus(data.status);
    } catch {
      /* ignore polling errors */
    }
  }, [botId]);

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 3000);
    return () => clearInterval(interval);
  }, [loadLogs]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  function flash(kind: "ok" | "err", text: string) {
    setMessage({ kind, text });
    setTimeout(() => setMessage(null), 4000);
  }

  async function save() {
    setSaving(true);
    try {
      const payload: Record<string, string> = { name, description, script };
      if (token.trim()) payload.token = token.trim();
      const { data } = await api.patch<Bot>(`/api/bots/${botId}`, payload);
      setBot(data);
      setHasToken(data.has_token);
      setToken("");
      setDirty(false);
      flash("ok", "Alteracoes salvas.");
    } catch (err) {
      flash("err", apiError(err, "Nao foi possivel salvar."));
    } finally {
      setSaving(false);
    }
  }

  async function start() {
    setBusy(true);
    try {
      if (dirty || token.trim()) await save();
      const { data } = await api.post<Bot>(`/api/bots/${botId}/start`);
      setStatus(data.status);
      flash("ok", "Bot iniciado.");
      setTimeout(loadLogs, 800);
    } catch (err) {
      flash("err", apiError(err, "Nao foi possivel iniciar o bot."));
    } finally {
      setBusy(false);
    }
  }

  async function stop() {
    setBusy(true);
    try {
      const { data } = await api.post<Bot>(`/api/bots/${botId}/stop`);
      setStatus(data.status);
      flash("ok", "Bot parado.");
    } catch (err) {
      flash("err", apiError(err, "Nao foi possivel parar o bot."));
    } finally {
      setBusy(false);
    }
  }

  if (!bot) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#060814]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const running = status === "running";

  return (
    <div className="flex min-h-screen flex-col bg-[#060814]">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/app"
              className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/5"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-white">{bot.name}</h1>
                <StatusBadge status={status} />
              </div>
              <p className="text-sm text-slate-500">
                {hasToken ? "Token configurado" : "Nenhum token configurado"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={save} disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Salvando..." : "Salvar"}
            </Button>
            {running ? (
              <Button variant="danger" onClick={stop} disabled={busy}>
                <Square className="h-4 w-4" /> Parar
              </Button>
            ) : (
              <Button variant="success" onClick={start} disabled={busy}>
                <Play className="h-4 w-4" /> Iniciar
              </Button>
            )}
          </div>
        </div>

        {message && (
          <div
            className={`mt-4 rounded-lg px-4 py-2.5 text-sm ${
              message.kind === "ok"
                ? "bg-emerald-500/10 text-emerald-300"
                : "bg-rose-500/10 text-rose-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="mt-6 grid flex-1 gap-6 lg:grid-cols-[1fr_360px]">
          {/* Editor */}
          <Card className="flex min-h-[520px] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="font-mono text-sm text-slate-400">
                bot_{bot.id}.py
              </span>
              <span className="text-xs text-slate-500">Python 3</span>
            </div>
            <div className="flex-1">
              <Editor
                height="100%"
                defaultLanguage="python"
                theme="vs-dark"
                value={script}
                onChange={(value) => {
                  setScript(value ?? "");
                  setDirty(true);
                }}
                options={{
                  fontSize: 14,
                  fontFamily: "JetBrains Mono, monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 16 },
                  automaticLayout: true,
                }}
              />
            </div>
          </Card>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            <Card className="p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <KeyRound className="h-4 w-4 text-brand-400" /> Configuracao
              </h3>
              <div className="mt-4 space-y-4">
                <Field label="Nome">
                  <Input
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Descricao">
                  <Input
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field
                  label="Token do bot"
                  hint={
                    hasToken
                      ? "Um token ja esta salvo. Preencha para substituir."
                      : "Cole o token do @BotFather."
                  }
                >
                  <Input
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder={hasToken ? "••••••••••••••••" : "123456789:ABC..."}
                    className="font-mono"
                  />
                </Field>
              </div>
            </Card>

            <Card className="flex min-h-[260px] flex-1 flex-col overflow-hidden">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                <Terminal className="h-4 w-4 text-brand-400" />
                <span className="text-sm font-semibold text-white">Logs</span>
                {running && (
                  <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    ao vivo
                  </span>
                )}
              </div>
              <pre
                ref={logRef}
                className="flex-1 overflow-auto whitespace-pre-wrap break-words bg-[#0b0f1f] p-4 font-mono text-xs leading-relaxed text-slate-300"
              >
                {logs || "Sem logs ainda. Inicie o bot para ver a saida aqui."}
              </pre>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
