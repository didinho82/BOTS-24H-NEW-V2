# BotForge

Plataforma profissional para **criar, hospedar e escalar bots de Telegram em Python**.
O usuário cria uma conta, cola o token do bot (gerado no [@BotFather](https://t.me/BotFather)),
escreve o código em Python puro num editor completo e coloca o bot no ar 24/7 — com
logs em tempo real, tudo pelo navegador.

## Como funciona

1. **Crie o bot no BotFather** e copie o token.
2. **Crie um projeto no BotForge**, cole o token e escreva seu código Python no editor (Monaco).
3. **Inicie o bot.** Cada bot roda como um processo isolado no servidor usando a biblioteca
   [`python-telegram-bot`](https://python-telegram-bot.org). O token é injetado no seu
   script pela variável global `BOT_TOKEN` — você nunca precisa colocar o token no código.
4. **Acompanhe os logs ao vivo** e pare/reinicie quando quiser.

## Arquitetura

```
telegram-bot-studio/
├── backend/            # API FastAPI + gerenciador de processos dos bots
│   ├── app/
│   │   ├── main.py           # app FastAPI, CORS, rotas
│   │   ├── config.py         # settings (pydantic-settings)
│   │   ├── database.py       # SQLAlchemy engine/session
│   │   ├── models.py         # User, Bot
│   │   ├── schemas.py        # schemas Pydantic
│   │   ├── auth.py           # JWT + hashing de senha
│   │   ├── bot_manager.py    # start/stop/logs dos processos dos bots
│   │   └── routers/          # /api/auth e /api/bots
│   └── runner/run_bot.py     # harness que executa o script do usuário
└── frontend/           # SPA React + Vite + Tailwind + Monaco
    └── src/
        ├── pages/            # Landing, Login, Register, Dashboard, BotEditor
        ├── components/       # UI, header, layouts
        └── lib/              # cliente axios, auth context, tipos
```

Cada bot é um **processo do sistema operacional separado** rodando o harness
`runner/run_bot.py`, que carrega o script do usuário e injeta o token via a
variável de ambiente `BOTFORGE_TOKEN` (exposta como `BOT_TOKEN` no script).
O `stdout`/`stderr` de cada bot é capturado num arquivo de log por bot que o
frontend consulta.

## Rodando localmente

### Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # ajuste SECRET_KEY para produção
uvicorn app.main:app --reload --port 8000
```

A API sobe em `http://127.0.0.1:8000` (docs em `/docs`).

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

O site sobe em `http://localhost:5173` e faz proxy de `/api` para o backend.

## Variáveis de ambiente (backend)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `SECRET_KEY` | *(dev)* | Chave para assinar os JWT. **Troque em produção.** |
| `DATABASE_URL` | SQLite local | URL do banco (SQLAlchemy). |
| `CORS_ORIGINS` | `localhost:5173` | Origens permitidas (separadas por vírgula). |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `10080` | Validade do token (7 dias). |

## Segurança

- Senhas são armazenadas com hash bcrypt; sessões usam JWT.
- Cada usuário só enxerga e controla os próprios bots.
- Os bots executam código Python arbitrário do usuário — em produção, rode cada
  processo em um ambiente isolado (container/sandbox, usuário sem privilégios,
  limites de CPU/memória) antes de expor a plataforma publicamente.
