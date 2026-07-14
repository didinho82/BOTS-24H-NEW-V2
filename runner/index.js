// BOTS 24H — Runner
// Processo que roda 24/7 (Railway, Render, VPS...) e executa os bots.
// Ele conversa com o painel através do Supabase:
//  - lê comandos pendentes em bot_commands (start/stop/restart)
//  - garante que bots com desired_state = 'running' estejam rodando (auto-restart)
//  - envia logs para bot_logs e métricas/heartbeat para bots
import { createClient } from "@supabase/supabase-js";
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BOTS_DIR = process.env.BOTS_DIR || path.resolve("./bots-data");
const POLL_INTERVAL_MS = 3000;
const HEARTBEAT_INTERVAL_MS = 15000;
const RESTART_BACKOFF_MS = 5000;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nas variáveis de ambiente.");
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
mkdirSync(BOTS_DIR, { recursive: true });

/** @type {Map<string, { child: import('node:child_process').ChildProcess, startedAt: number, stopping: boolean }>} */
const running = new Map();

function log(msg) {
  console.log(`[runner] ${new Date().toISOString()} ${msg}`);
}

async function botLog(botId, level, message) {
  const trimmed = String(message).slice(0, 4000);
  if (!trimmed.trim()) return;
  await db.from("bot_logs").insert({ bot_id: botId, level, message: trimmed });
}

async function setBot(botId, fields) {
  await db.from("bots").update(fields).eq("id", botId);
}

function botDir(bot) {
  return path.join(BOTS_DIR, bot.id);
}

function prepareWorkdir(bot) {
  const dir = botDir(bot);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    if (bot.repo_url) {
      log(`clonando ${bot.repo_url} para ${dir}`);
      execFileSync("git", ["clone", "--depth", "1", bot.repo_url, dir], { stdio: "inherit" });
      installDeps(bot, dir);
    }
  }
  return dir;
}

function installDeps(bot, dir) {
  try {
    if (bot.runtime === "node" && existsSync(path.join(dir, "package.json"))) {
      log(`npm install em ${dir}`);
      execFileSync("npm", ["install", "--omit=dev"], { cwd: dir, stdio: "inherit" });
    } else if (bot.runtime === "python" && existsSync(path.join(dir, "requirements.txt"))) {
      log(`pip install em ${dir}`);
      execFileSync("pip", ["install", "-r", "requirements.txt"], { cwd: dir, stdio: "inherit" });
    }
  } catch (err) {
    log(`falha ao instalar dependências do bot ${bot.id}: ${err.message}`);
  }
}

async function startBot(bot) {
  if (running.has(bot.id)) return;
  let dir;
  try {
    dir = prepareWorkdir(bot);
  } catch (err) {
    await botLog(bot.id, "error", `Falha ao preparar diretório: ${err.message}`);
    await setBot(bot.id, { status: "error" });
    return;
  }

  await setBot(bot.id, { status: "starting" });
  await botLog(bot.id, "info", `Iniciando: ${bot.start_command}`);

  const child = spawn(bot.start_command, {
    cwd: dir,
    shell: true,
    env: { ...process.env, ...(bot.env_vars || {}) },
  });

  const entry = { child, startedAt: Date.now(), stopping: false };
  running.set(bot.id, entry);

  child.stdout.on("data", (buf) => botLog(bot.id, "info", buf.toString()));
  child.stderr.on("data", (buf) => botLog(bot.id, "error", buf.toString()));

  child.on("spawn", () => setBot(bot.id, { status: "online", last_heartbeat: new Date().toISOString() }));

  child.on("exit", async (code) => {
    running.delete(bot.id);
    const wasStopping = entry.stopping;
    await botLog(bot.id, wasStopping ? "info" : "warn", `Processo saiu com código ${code}`);
    if (wasStopping) {
      await setBot(bot.id, { status: "stopped", uptime_seconds: 0, cpu_percent: null, memory_mb: null });
      return;
    }
    // crash: auto-restart se desired_state ainda for 'running'
    await setBot(bot.id, { status: "error" });
    setTimeout(async () => {
      const { data } = await db.from("bots").select("*").eq("id", bot.id).maybeSingle();
      if (data && data.desired_state === "running" && !running.has(bot.id)) {
        await db.from("bots").update({ restarts: (data.restarts || 0) + 1 }).eq("id", bot.id);
        await botLog(bot.id, "info", "Reiniciando automaticamente...");
        startBot(data);
      }
    }, RESTART_BACKOFF_MS);
  });
}

async function stopBot(botId) {
  const entry = running.get(botId);
  if (!entry) {
    await setBot(botId, { status: "stopped", uptime_seconds: 0, cpu_percent: null, memory_mb: null });
    return;
  }
  entry.stopping = true;
  await botLog(botId, "info", "Parando bot...");
  entry.child.kill("SIGTERM");
  setTimeout(() => {
    if (running.has(botId)) entry.child.kill("SIGKILL");
  }, 8000);
}

function readProcStats(pid) {
  try {
    const statm = readFileSync(`/proc/${pid}/statm`, "utf8").split(" ");
    const pageSize = 4096;
    const rssMb = (Number(statm[1]) * pageSize) / (1024 * 1024);
    return { memory_mb: Math.round(rssMb * 10) / 10 };
  } catch {
    return {};
  }
}

async function processCommands() {
  const { data: commands, error } = await db
    .from("bot_commands")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(20);
  if (error || !commands) return;

  for (const cmd of commands) {
    const { data: bot } = await db.from("bots").select("*").eq("id", cmd.bot_id).maybeSingle();
    let ok = true;
    try {
      if (!bot) {
        ok = false;
      } else if (cmd.command === "start") {
        await startBot(bot);
      } else if (cmd.command === "stop") {
        await stopBot(bot.id);
      } else if (cmd.command === "restart") {
        await stopBot(bot.id);
        setTimeout(async () => {
          const { data: fresh } = await db.from("bots").select("*").eq("id", bot.id).maybeSingle();
          if (fresh && fresh.desired_state === "running") startBot(fresh);
        }, 2000);
      }
    } catch (err) {
      ok = false;
      log(`erro ao processar comando ${cmd.id}: ${err.message}`);
    }
    await db.from("bot_commands").update({ status: ok ? "done" : "failed" }).eq("id", cmd.id);
  }
}

async function reconcile() {
  const { data: bots } = await db.from("bots").select("*");
  if (!bots) return;
  for (const bot of bots) {
    if (bot.desired_state === "running" && !running.has(bot.id)) {
      log(`reconcile: iniciando ${bot.name}`);
      await startBot(bot);
    } else if (bot.desired_state === "stopped" && running.has(bot.id)) {
      log(`reconcile: parando ${bot.name}`);
      await stopBot(bot.id);
    }
  }
}

async function heartbeat() {
  const now = new Date().toISOString();
  for (const [botId, entry] of running) {
    const stats = entry.child.pid ? readProcStats(entry.child.pid) : {};
    await setBot(botId, {
      status: "online",
      last_heartbeat: now,
      uptime_seconds: Math.floor((Date.now() - entry.startedAt) / 1000),
      ...stats,
    });
  }
}

// Healthcheck HTTP (Railway/Render exigem uma porta aberta em web services)
const port = Number(process.env.PORT || 3000);
createServer((_req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ ok: true, running: running.size }));
}).listen(port, () => log(`healthcheck na porta ${port}`));

log("runner iniciado");
await reconcile();
setInterval(processCommands, POLL_INTERVAL_MS);
setInterval(reconcile, 30000);
setInterval(heartbeat, HEARTBEAT_INTERVAL_MS);

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    log(`recebido ${sig}, encerrando bots...`);
    for (const [, entry] of running) {
      entry.stopping = true;
      entry.child.kill("SIGTERM");
    }
    setTimeout(() => process.exit(0), 3000);
  });
}
