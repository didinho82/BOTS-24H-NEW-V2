# BOTS 24H — Painel VPS + Runner

Criador: didomodz

Sistema completo para hospedar e gerenciar bots rodando **24/7**:

- **Painel** (este repositório, raiz): web app React/Vite compatível com Lovable — dashboard, criação de bots, start/stop/restart, logs ao vivo, CPU/memória/uptime.
- **Runner** (`runner/`): backend Node.js que roda 24/7 no Railway, Render ou num VPS e executa os bots de verdade (clona o repositório, instala dependências, reinicia automaticamente se cair).
- **Supabase**: banco de dados que conecta os dois (o painel envia comandos, o runner executa e devolve logs/status).

```
┌─────────────┐     comandos      ┌──────────┐     executa      ┌──────────┐
│   Painel    │ ───────────────▶  │ Supabase │ ◀─────────────── │  Runner  │
│  (Lovable)  │ ◀───────────────  │  (banco) │   logs/status    │ (24/7)   │
└─────────────┘   status/logs     └──────────┘                  └──────────┘
```

## Passo a passo

### 1. Supabase (banco)

1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. Abra **SQL Editor** e rode o conteúdo de [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
3. Em **Project Settings → API**, copie:
   - `Project URL`
   - `anon public key` (para o painel)
   - `service_role key` (para o runner — **nunca** coloque no frontend!)

### 2. Painel (Lovable)

1. No Lovable, importe este repositório do GitHub (o painel está na raiz).
2. Defina as variáveis de ambiente:
   ```
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-anon-key
   ```
3. Publique. Pronto — o painel já mostra a tela de configuração se faltar algo.

Rodando localmente:

```bash
npm install
cp .env.example .env   # preencha as variáveis
npm run dev            # http://localhost:8080
```

### 3. Runner (o "VPS" que roda os bots 24/7)

Escolha **uma** opção:

**Railway (recomendado, mais fácil):**
1. Crie um projeto em [railway.app](https://railway.app) → "Deploy from GitHub repo" → escolha este repo.
2. Em Settings → **Root Directory**, coloque `runner`.
3. Adicione as variáveis: `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.
4. (Opcional) Adicione um Volume montado em `/data` para os bots persistirem entre deploys.

**Render:**
1. Em [render.com](https://render.com) → New → Blueprint → aponte para este repo (usa `runner/render.yaml`).
2. Preencha `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` quando pedir.

**VPS próprio (Docker):**
```bash
cd runner
docker build -t bots-24h-runner .
docker run -d --name runner --restart unless-stopped \
  -e SUPABASE_URL=https://SEU-PROJETO.supabase.co \
  -e SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key \
  -v bots-data:/data \
  bots-24h-runner
```

### 4. Adicionar um bot

1. No painel, clique em **Novo Bot**.
2. Preencha nome, runtime (Node.js ou Python), o comando de inicialização (ex: `node index.js`) e a URL do repositório Git do bot.
3. Adicione as variáveis de ambiente do bot (tokens etc.).
4. Clique em **Iniciar** — o runner clona o repo, instala as dependências e mantém o bot rodando. Se o bot cair, ele reinicia sozinho.

Há um bot de exemplo em [`examples/bot-exemplo`](examples/bot-exemplo) para testar.

## Segurança

- A `service_role key` só vai no runner (backend). O painel usa apenas a `anon key`.
- As políticas RLS padrão liberam o painel para qualquer pessoa com a anon key. Para exigir login, ative o Supabase Auth e ajuste as políticas conforme comentado na migração.

## Estrutura

```
├── src/                  # Painel React (Lovable)
├── supabase/migrations/  # Schema do banco
├── runner/               # Backend 24/7 (Railway/Render/VPS)
└── examples/bot-exemplo/ # Bot de teste
```
