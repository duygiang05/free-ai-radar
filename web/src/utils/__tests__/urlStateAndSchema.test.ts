import { describe, expect, it } from 'vitest';
import { parseCloudServices, parseLlmDataset, parseLocalModels } from '../schemaValidator';
import { getBoolParam, getLangFromUrl, getNumberParam, getTabFromUrl } from '../urlState';

describe('urlState helpers', () => {
  it('parses valid tabs and language params safely', () => {
    expect(getTabFromUrl('?tab=cloud')).toBe('cloud');
    expect(getTabFromUrl('?tab=laptop')).toBe('laptop');
    expect(getTabFromUrl('?tab=invalid')).toBe('llm');
    expect(getTabFromUrl('')).toBe('llm');
    expect(getLangFromUrl('?lang=vi')).toBe('vi');
    expect(getLangFromUrl('?lang=en')).toBe('en');
    expect(getLangFromUrl('?lang=jp')).toBeNull();
  });

  it('parses boolean and bounded numeric params safely', () => {
    expect(getBoolParam('nocard', '?nocard=1')).toBe(true);
    expect(getBoolParam('nosleep', '?nocard=1')).toBe(false);
    expect(getNumberParam('ram', 16, [8, 16, 32, 64], '?ram=32')).toBe(32);
    expect(getNumberParam('ram', 16, [8, 16, 32, 64], '?ram=999')).toBe(16);
  });
});

describe('schemaValidator', () => {
  it('filters out malformed records without throwing', () => {
    const llm = parseLlmDataset({
      updated_at: '2026-12-08T00:00:00Z',
      models: [
        { id: 'ok:1', model_id: 'demo', provider: 'Groq', name: 'Demo', context_length: 8192 },
        { broken: true },
      ],
    });
    expect(llm?.models).toHaveLength(1);
    expect(llm?.models[0].provider).toBe('Groq');

    const cloud = parseCloudServices([
      { id: 'neon', name: 'Neon', category: 'Database', url: 'https://neon.tech' },
      { id: 'bad', name: 'Bad', category: 'UnknownCategory' },
    ]);
    expect(cloud).toHaveLength(1);

    const local = parseLocalModels([{ id: 'm1', name: 'M1', min_ram_gb: 8 }, null]);
    expect(local).toHaveLength(1);
  });
});
