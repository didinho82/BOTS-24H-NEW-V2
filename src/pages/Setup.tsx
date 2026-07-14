import { Server } from "lucide-react";

export default function Setup() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-lg bg-card border border-border rounded-2xl p-8">
        <div className="flex items-center gap-3 mb-4">
          <Server className="text-primary" size={26} />
          <h1 className="text-xl font-bold text-white">BOTS 24H — Configuração</h1>
        </div>
        <p className="text-sm text-slate-400 mb-4">
          O painel precisa das credenciais do Supabase para funcionar. Defina as variáveis de
          ambiente abaixo (no Lovable: Project Settings → Environment Variables):
        </p>
        <pre className="bg-black/50 border border-border rounded-lg p-4 text-xs font-mono text-primary mb-4">
{`VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key`}
        </pre>
        <p className="text-sm text-slate-400">
          Depois rode a migração SQL em <code className="text-primary">supabase/migrations/</code> no
          SQL Editor do Supabase e implante o runner (pasta <code className="text-primary">runner/</code>)
          no Railway, Render ou num VPS. Veja o README para o passo a passo completo.
        </p>
      </div>
    </div>
  );
}
