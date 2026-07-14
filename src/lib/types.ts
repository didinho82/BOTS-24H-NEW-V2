export type BotStatus = "offline" | "starting" | "online" | "stopped" | "error";
export type DesiredState = "running" | "stopped";
export type Runtime = "node" | "python";

export interface Bot {
  id: string;
  name: string;
  description: string | null;
  runtime: Runtime;
  start_command: string;
  repo_url: string | null;
  env_vars: Record<string, string>;
  status: BotStatus;
  desired_state: DesiredState;
  cpu_percent: number | null;
  memory_mb: number | null;
  uptime_seconds: number | null;
  restarts: number;
  last_heartbeat: string | null;
  created_at: string;
}

export interface BotLog {
  id: number;
  bot_id: string;
  level: "info" | "warn" | "error";
  message: string;
  created_at: string;
}

export interface BotCommand {
  id: number;
  bot_id: string;
  command: "start" | "stop" | "restart";
  status: "pending" | "done" | "failed";
  created_at: string;
}
