import { supabase } from "./supabase";
import type { Bot, BotLog, DesiredState, Runtime } from "./types";

function db() {
  if (!supabase) throw new Error("Supabase não configurado");
  return supabase;
}

export async function listBots(): Promise<Bot[]> {
  const { data, error } = await db()
    .from("bots")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Bot[];
}

export async function getBot(id: string): Promise<Bot | null> {
  const { data, error } = await db().from("bots").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Bot | null;
}

export async function createBot(input: {
  name: string;
  description: string;
  runtime: Runtime;
  start_command: string;
  repo_url: string;
  env_vars: Record<string, string>;
}): Promise<Bot> {
  const { data, error } = await db()
    .from("bots")
    .insert({
      name: input.name,
      description: input.description || null,
      runtime: input.runtime,
      start_command: input.start_command,
      repo_url: input.repo_url || null,
      env_vars: input.env_vars,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Bot;
}

export async function deleteBot(id: string): Promise<void> {
  const { error } = await db().from("bots").delete().eq("id", id);
  if (error) throw error;
}

export async function sendCommand(
  botId: string,
  command: "start" | "stop" | "restart"
): Promise<void> {
  const desired: DesiredState = command === "stop" ? "stopped" : "running";
  const { error: e1 } = await db()
    .from("bots")
    .update({ desired_state: desired })
    .eq("id", botId);
  if (e1) throw e1;
  const { error: e2 } = await db()
    .from("bot_commands")
    .insert({ bot_id: botId, command });
  if (e2) throw e2;
}

export async function getLogs(botId: string, limit = 200): Promise<BotLog[]> {
  const { data, error } = await db()
    .from("bot_logs")
    .select("*")
    .eq("bot_id", botId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as BotLog[]).reverse();
}
