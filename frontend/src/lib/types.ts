export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export type BotStatus = "stopped" | "running" | "error";

export interface BotSummary {
  id: number;
  name: string;
  description: string;
  status: BotStatus;
  has_token: boolean;
  updated_at: string;
}

export interface Bot {
  id: number;
  name: string;
  description: string;
  script: string;
  status: BotStatus;
  has_token: boolean;
  created_at: string;
  updated_at: string;
}

export interface LogsResponse {
  bot_id: number;
  status: BotStatus;
  logs: string;
}
