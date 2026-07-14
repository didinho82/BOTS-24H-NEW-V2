import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { createBot } from "../lib/api";
import type { Runtime } from "../lib/types";

export default function NewBot() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [runtime, setRuntime] = useState<Runtime>("node");
  const [startCommand, setStartCommand] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [envRows, setEnvRows] = useState<{ key: string; value: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const env_vars: Record<string, string> = {};
      for (const row of envRows) {
        if (row.key.trim()) env_vars[row.key.trim()] = row.value;
      }
      const bot = await createBot({
        name,
        description,
        runtime,
        start_command: startCommand,
        repo_url: repoUrl,
        env_vars,
      });
      navigate(`/bots/${bot.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-white mb-6">
        <ArrowLeft size={15} /> Voltar
      </Link>
      <h1 className="text-2xl font-bold text-white mb-6">Novo Bot</h1>

      <form onSubmit={submit} className="space-y-5">
        <Field label="Nome *">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="meu-bot-whatsapp"
            className={inputCls}
          />
        </Field>

        <Field label="Descrição">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Bot que responde mensagens automaticamente"
            className={inputCls}
          />
        </Field>

        <Field label="Runtime *">
          <select value={runtime} onChange={(e) => setRuntime(e.target.value as Runtime)} className={inputCls}>
            <option value="node">Node.js</option>
            <option value="python">Python</option>
          </select>
        </Field>

        <Field label="Comando de inicialização *">
          <input
            required
            value={startCommand}
            onChange={(e) => setStartCommand(e.target.value)}
            placeholder={runtime === "node" ? "node index.js" : "python main.py"}
            className={`${inputCls} font-mono`}
          />
        </Field>

        <Field label="URL do repositório Git (o runner clona automaticamente)">
          <input
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/usuario/meu-bot.git"
            className={inputCls}
          />
        </Field>

        <Field label="Variáveis de ambiente">
          <div className="space-y-2">
            {envRows.map((row, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={row.key}
                  onChange={(e) =>
                    setEnvRows(envRows.map((r, j) => (j === i ? { ...r, key: e.target.value } : r)))
                  }
                  placeholder="TOKEN"
                  className={`${inputCls} font-mono flex-1`}
                />
                <input
                  value={row.value}
                  onChange={(e) =>
                    setEnvRows(envRows.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)))
                  }
                  placeholder="valor"
                  className={`${inputCls} font-mono flex-1`}
                />
                <button
                  type="button"
                  onClick={() => setEnvRows(envRows.filter((_, j) => j !== i))}
                  className="p-2 text-danger hover:bg-danger/10 rounded-lg"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setEnvRows([...envRows, { key: "", value: "" }])}
              className="flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <Plus size={14} /> Adicionar variável
            </button>
          </div>
        </Field>

        {error && <div className="bg-danger/10 text-danger rounded-lg p-4 text-sm">{error}</div>}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-primary text-background font-semibold py-2.5 rounded-lg hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Criando..." : "Criar Bot"}
        </button>
      </form>
    </div>
  );
}

const inputCls =
  "w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-muted focus:outline-none focus:border-primary";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm text-slate-300 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
