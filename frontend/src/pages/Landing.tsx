import { Link } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  Cpu,
  KeyRound,
  Rocket,
  ScrollText,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { Logo } from "../components/Logo";
import { Button } from "../components/ui";

const features = [
  {
    icon: Code2,
    title: "Editor Python completo",
    text: "Escreva seus bots em Python puro com um editor profissional (Monaco), realce de sintaxe e a biblioteca python-telegram-bot pronta para uso.",
  },
  {
    icon: KeyRound,
    title: "Basta o token",
    text: "Cole o token do @BotFather uma vez. Ele e injetado no seu script com seguranca via BOT_TOKEN — sem deixar segredos no codigo.",
  },
  {
    icon: Cpu,
    title: "Hospedagem 24/7",
    text: "Cada bot roda como um processo isolado no servidor. Inicie e pare com um clique, sem configurar nada de infraestrutura.",
  },
  {
    icon: ScrollText,
    title: "Logs em tempo real",
    text: "Acompanhe a saida do seu bot ao vivo. Depure erros na hora com os logs de execucao direto no painel.",
  },
  {
    icon: ShieldCheck,
    title: "Contas isoladas",
    text: "Autenticacao com JWT. Cada usuario ve e controla apenas os seus proprios bots.",
  },
  {
    icon: Zap,
    title: "Do zero ao ar em minutos",
    text: "Comece com um template funcional, ajuste o comportamento e publique. Simples assim.",
  },
];

const steps = [
  {
    n: "01",
    title: "Crie o bot no BotFather",
    text: "Fale com o @BotFather no Telegram e gere o token do seu bot.",
  },
  {
    n: "02",
    title: "Cole o token no BotForge",
    text: "Crie um projeto, cole o token e escreva seu codigo Python no editor.",
  },
  {
    n: "03",
    title: "Inicie e monitore",
    text: "Clique em iniciar. Seu bot fica online 24/7 e voce acompanha os logs.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#060814] text-white">
      <div className="bg-grid">
        {/* Nav */}
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Logo />
          <nav className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost">Entrar</Button>
            </Link>
            <Link to="/register">
              <Button>Comecar gratis</Button>
            </Link>
          </nav>
        </header>

        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-24 pt-16 text-center">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-slate-300">
              <Rocket className="h-4 w-4 text-brand-400" />
              A plataforma para criar bots de Telegram em Python
            </span>
          </div>
          <h1 className="mx-auto mt-8 max-w-4xl animate-fade-up text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Crie, hospede e escale seus{" "}
            <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-brand-600 bg-clip-text text-transparent">
              bots de Telegram
            </span>{" "}
            em Python
          </h1>
          <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-lg text-slate-400">
            Cole o token do seu bot, escreva o codigo em Python e coloque no ar em
            minutos. A gente cuida da execucao, dos logs e da hospedagem 24/7.
          </p>
          <div className="mt-10 flex animate-fade-up items-center justify-center gap-4">
            <Link to="/register">
              <Button className="px-6 py-3 text-base">
                Criar meu primeiro bot <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" className="px-6 py-3 text-base">
                Ja tenho conta
              </Button>
            </Link>
          </div>

          {/* Code preview */}
          <div className="mx-auto mt-16 max-w-3xl animate-fade-up overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f1f] text-left shadow-2xl">
            <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-rose-500/70" />
              <span className="h-3 w-3 rounded-full bg-amber-500/70" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/70" />
              <span className="ml-3 font-mono text-xs text-slate-500">
                meu_bot.py
              </span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed text-slate-300">
              <code>{`from telegram import Update
from telegram.ext import ApplicationBuilder, CommandHandler

async def start(update: Update, ctx):
    await update.message.reply_text("Ola! Estou no ar 🚀")

app = ApplicationBuilder().token(BOT_TOKEN).build()
app.add_handler(CommandHandler("start", start))
app.run_polling()`}</code>
            </pre>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold sm:text-4xl">
            Tudo que voce precisa para publicar um bot
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-400">
            Do editor ao deploy, sem sair da plataforma.
          </p>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-brand-500/40 hover:bg-white/[0.05]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600/20 text-brand-300">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {f.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold sm:text-4xl">
            Como funciona
          </h2>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.n}
                className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-7"
              >
                <span className="font-mono text-4xl font-bold text-brand-500/40">
                  {s.n}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="overflow-hidden rounded-3xl border border-brand-500/30 bg-gradient-to-br from-brand-900/40 to-brand-700/10 p-12 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Pronto para colocar seu bot no ar?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">
              Crie sua conta gratuita e publique seu primeiro bot de Telegram hoje.
            </p>
            <Link to="/register" className="mt-8 inline-block">
              <Button className="px-6 py-3 text-base">
                Comecar agora <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        <footer className="border-t border-white/5">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
            <Logo />
            <p className="text-sm text-slate-500">
              Feito para criadores de bots. Powered by Python.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
