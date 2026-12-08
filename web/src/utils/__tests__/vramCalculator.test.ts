import { describe, expect, it } from 'vitest';
import type { LlmModel, LocalModel } from '../../types/radar';
import { evaluateLocalModelFit } from '../vramCalculator';

const sampleLocalModel: LocalModel = {
  id: 'qwen2.5-coder-7b',
  name: 'Qwen 2.5 Coder 7B',
  ollama_cmd: 'ollama run qwen2.5-coder:7b',
  params_b: 7.6,
  quantization: 'Q4_K_M',
  min_vram_gb: 5.5,
  min_ram_gb: 8,
  best_for: ['Coding'],
  cloud_fallback_model_id: 'codestral-latest',
};

const sampleCloudModels: LlmModel[] = [
  {
    id: 'mistral:codestral-latest',
    provider: 'Mistral La Plateforme',
    name: 'Codestral',
    model_id: 'codestral-latest',
    base_url: 'https://api.mistral.ai/v1',
    context_length: 256000,
    rate_limit: '1 req/sec',
    openai_compatible: true,
    supports_tools: true,
    supports_vision: false,
    requires_card: false,
    tags: ['coding'],
    is_new: false,
    first_seen: '2026-12-01',
    docs_url: 'https://docs.mistral.ai/',
  },
];

describe('evaluateLocalModelFit', () => {
  it('returns smooth with Q4_K_M when VRAM just meets minimum', () => {
    const res = evaluateLocalModelFit(sampleLocalModel, 16, 6, sampleCloudModels);
    expect(res.status).toBe('smooth');
    expect(res.recommendedQuant).toBe('Q4_K_M');
  });

  it('recommends Q8_0 when GPU VRAM has ample headroom', () => {
    const res = evaluateLocalModelFit(sampleLocalModel, 32, 12, sampleCloudModels);
    expect(res.status).toBe('smooth');
    expect(res.recommendedQuant).toBe('Q8_0');
  });

  it('returns playable on CPU/RAM when no GPU but sufficient RAM (EN default & VI)', () => {
    const resEn = evaluateLocalModelFit(sampleLocalModel, 16, 0, sampleCloudModels);
    expect(resEn.status).toBe('playable');
    expect(resEn.headline).toContain('Playable (CPU / RAM)');

    const resVi = evaluateLocalModelFit(sampleLocalModel, 16, 0, sampleCloudModels, 'vi');
    expect(resVi.headline).toContain('Chạy được');
  });

  it('returns overloaded with matched cloud fallback when hardware is insufficient', () => {
    const heavyModel: LocalModel = {
      ...sampleLocalModel,
      id: 'llama3.3-70b',
      min_vram_gb: 44,
      min_ram_gb: 64,
    };
    const res = evaluateLocalModelFit(heavyModel, 8, 0, sampleCloudModels);
    expect(res.status).toBe('overloaded');
    expect(res.fallbackModel?.model_id).toBe('codestral-latest');
  });
});
