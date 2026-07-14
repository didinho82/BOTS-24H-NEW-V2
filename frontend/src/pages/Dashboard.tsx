import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Bot as BotIcon, Plus, Trash2, X } from "lucide-react";

import { AppHeader } from "../components/AppHeader";
import { Button, Card, Field, Input, StatusBadge, Textarea } from "../components/ui";
import { api, apiError } from "../lib/api";
import type { BotSummary } from "../lib/types";

function CreateBotModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post("/api/bots", { name, description, token });
      onCreated();
    } catch (err) {
      setError(apiError(err, "Nao foi possivel criar o bot."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Novo bot</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <Field label="Nome do bot">
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Meu bot incrivel"
            />
          </Field>
          <Field label="Descricao" hint="Opcional">
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="O que esse bot faz?"
            />
          </Field>
          <Field
            label="Token do bot"
            hint="Gere com o @BotFather no Telegram. Voce pode adicionar depois."
          >
            <Input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="123456789:ABCdef..."
              className="font-mono"
            />
          </Field>
          {error && (
            <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Criando..." : "Criar bot"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function Dashboard() {
  const [bots, setBots] = useState<BotSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<BotSummary[]>("/api/bots");
      setBots(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [load]);

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Excluir o bot "${name}"? Esta acao nao pode ser desfeita.`)) return;
    await api.delete(`/api/bots/${id}`);
    load();
  }

  return (
    <div className="min-h-screen bg-[#060814]">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Meus bots</h1>
            <p className="mt-1 text-sm text-slate-400">
              Crie, edite e controle a execucao dos seus bots de Telegram.
            </p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="h-4 w-4" /> Novo bot
          </Button>
        </div>

        {loading ? (
          <div className="mt-16 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        ) : bots.length === 0 ? (
          <Card className="mt-10 flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-300">
              <BotIcon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              Nenhum bot ainda
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Crie seu primeiro bot, escreva o codigo em Python e coloque no ar.
            </p>
            <Button className="mt-6" onClick={() => setShowModal(true)}>
              <Plus className="h-4 w-4" /> Criar primeiro bot
            </Button>
          </Card>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bots.map((bot) => (
              <Card
                key={bot.id}
                className="group flex flex-col p-5 transition-colors hover:border-brand-500/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/app/bots/${bot.id}`} className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-semibold text-white group-hover:text-brand-300">
                      {bot.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-slate-400">
                      {bot.description || "Sem descricao"}
                    </p>
                  </Link>
                  <button
                    onClick={() => handleDelete(bot.id, bot.name)}
                    className="rounded-lg p-2 text-slate-500 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-300 group-hover:opacity-100"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <StatusBadge status={bot.status} />
                  {!bot.has_token && (
                    <span className="text-xs text-amber-400">Sem token</span>
                  )}
                </div>
                <Link
                  to={`/app/bots/${bot.id}`}
                  className="mt-4 text-sm font-medium text-brand-400 hover:text-brand-300"
                >
                  Abrir editor →
                </Link>
              </Card>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <CreateBotModal
          onClose={() => setShowModal(false)}
          onCreated={() => {
            setShowModal(false);
            load();
          }}
        />
      )}
    </div>
  );
}
