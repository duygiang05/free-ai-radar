import type {
  ChangelogDataset,
  CloudService,
  CloudStatusDataset,
  LlmDataset,
  LlmModel,
  LocalModel,
} from '../types/radar';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

export function parseLlmDataset(raw: unknown): LlmDataset | null {
  if (!isRecord(raw) || !Array.isArray(raw.models)) return null;

  const models: LlmModel[] = [];
  for (const item of raw.models) {
    if (!isRecord(item)) continue;
    const id = asString(item.id);
    const modelId = asString(item.model_id);
    if (!id || !modelId) continue;

    models.push({
      id,
      provider: asString(item.provider, 'Unknown'),
      name: asString(item.name, modelId),
      model_id: modelId,
      base_url: asString(item.base_url),
      context_length: asNumber(item.context_length, 0),
      rate_limit: asString(item.rate_limit, 'Xem tài liệu nhà cung cấp'),
      openai_compatible: asBoolean(item.openai_compatible, true),
      supports_tools: asBoolean(item.supports_tools, false),
      supports_vision: asBoolean(item.supports_vision, false),
      requires_card: asBoolean(item.requires_card, false),
      tags: asStringArray(item.tags),
      is_new: asBoolean(item.is_new, false),
      first_seen: asString(item.first_seen),
      docs_url: asString(item.docs_url),
    });
  }

  return {
    updated_at: asString(raw.updated_at),
    total_free_models: models.length,
    models,
  };
}

const VALID_CATEGORIES = new Set([
  'Frontend Hosting',
  'Backend Hosting',
  'Database',
  'Storage & Auth',
]);

export function parseCloudServices(raw: unknown): CloudService[] {
  if (!Array.isArray(raw)) return [];
  const results: CloudService[] = [];

  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id);
    const category = asString(item.category);
    if (!id || !VALID_CATEGORIES.has(category)) continue;

    results.push({
      id,
      name: asString(item.name, id),
      category: category as CloudService['category'],
      sub_type: asString(item.sub_type),
      free_tier_summary: asString(item.free_tier_summary),
      requires_card: asBoolean(item.requires_card, false),
      has_sleep: asBoolean(item.has_sleep, false),
      sleep_note: asString(item.sleep_note),
      url: asString(item.url),
      env_var_name: asString(item.env_var_name, 'SERVICE_URL'),
      tags: asStringArray(item.tags),
    });
  }

  return results;
}

export function parseCloudStatusDataset(raw: unknown): CloudStatusDataset | null {
  if (!isRecord(raw) || !isRecord(raw.services)) return null;
  const summary = isRecord(raw.summary) ? raw.summary : {};

  return {
    checked_at: asString(raw.checked_at),
    summary: {
      total: asNumber(summary.total, 0),
      alive: asNumber(summary.alive, 0),
      warning: asNumber(summary.warning, 0),
      dead: asNumber(summary.dead, 0),
    },
    services: raw.services as CloudStatusDataset['services'],
  };
}

export function parseLocalModels(raw: unknown): LocalModel[] {
  if (!Array.isArray(raw)) return [];
  const results: LocalModel[] = [];

  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id);
    if (!id) continue;

    results.push({
      id,
      name: asString(item.name, id),
      ollama_cmd: asString(item.ollama_cmd),
      params_b: asNumber(item.params_b, 0),
      quantization: asString(item.quantization, 'Q4_K_M'),
      min_vram_gb: asNumber(item.min_vram_gb, 0),
      min_ram_gb: asNumber(item.min_ram_gb, 8),
      best_for: asStringArray(item.best_for),
      cloud_fallback_model_id: asString(item.cloud_fallback_model_id),
    });
  }

  return results;
}

export function parseChangelogDataset(raw: unknown): ChangelogDataset | null {
  if (!isRecord(raw) || !Array.isArray(raw.events)) return null;
  return {
    updated_at: asString(raw.updated_at),
    events: raw.events as ChangelogDataset['events'],
  };
}
