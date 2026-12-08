export type TabId = 'llm' | 'cloud' | 'laptop' | 'composer' | 'changelog';

export type ThemeMode = 'light' | 'dark';

export type Language = 'en' | 'vi';

export interface LlmModel {
  id: string;
  provider: string;
  name: string;
  model_id: string;
  base_url: string;
  context_length: number;
  rate_limit: string;
  openai_compatible: boolean;
  supports_tools: boolean;
  supports_vision: boolean;
  requires_card: boolean;
  tags: string[];
  is_new: boolean;
  first_seen: string;
  docs_url: string;
}

export interface LlmDataset {
  updated_at: string;
  total_free_models: number;
  models: LlmModel[];
}

export type CloudCategory =
  | 'Frontend Hosting'
  | 'Backend Hosting'
  | 'Database'
  | 'Storage & Auth';

export interface CloudService {
  id: string;
  name: string;
  category: CloudCategory;
  sub_type: string;
  free_tier_summary: string;
  requires_card: boolean;
  has_sleep: boolean;
  sleep_note: string;
  url: string;
  env_var_name: string;
  tags: string[];
}

export type HealthStatus = 'alive' | 'warning' | 'dead';

export interface CloudServiceHealth {
  id: string;
  name: string;
  url: string;
  status: HealthStatus;
  http_status: number | null;
  latency_ms: number;
  note: string;
  checked_at: string;
}

export interface CloudStatusDataset {
  checked_at: string;
  summary: {
    total: number;
    alive: number;
    warning: number;
    dead: number;
  };
  services: Record<string, CloudServiceHealth>;
}

export interface LocalModel {
  id: string;
  name: string;
  ollama_cmd: string;
  params_b: number;
  quantization: string;
  min_vram_gb: number;
  min_ram_gb: number;
  best_for: string[];
  cloud_fallback_model_id: string;
}

export interface ChangelogModelRef {
  id: string;
  name: string;
  provider: string;
  model_id: string;
  context_length?: number;
  docs_url?: string;
}

export interface ChangelogEvent {
  id: string;
  timestamp: string;
  date: string;
  event_type: 'daily_diff' | 'initial_sync' | string;
  summary: string;
  total_models: number;
  added: ChangelogModelRef[];
  removed: ChangelogModelRef[];
}

export interface ChangelogDataset {
  updated_at: string;
  events: ChangelogEvent[];
}
