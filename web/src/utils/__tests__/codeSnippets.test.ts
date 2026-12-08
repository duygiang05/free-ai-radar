import { describe, expect, it } from 'vitest';
import type { CloudService, LlmModel } from '../../types/radar';
import {
  formatContextLength,
  generateCodingToolJson,
  generateCurlSnippet,
  generatePythonSnippet,
  generateStackEnvExample,
  getProviderEnvVar,
} from '../codeSnippets';

const sampleModel: LlmModel = {
  id: 'groq:llama-3.3-70b-versatile',
  provider: 'Groq',
  name: 'Llama 3.3 70B Versatile',
  model_id: 'llama-3.3-70b-versatile',
  base_url: 'https://api.groq.com/openai/v1/',
  context_length: 131072,
  rate_limit: '30 req/min',
  openai_compatible: true,
  supports_tools: true,
  supports_vision: false,
  requires_card: false,
  tags: ['fast'],
  is_new: false,
  first_seen: '2026-12-01',
  docs_url: 'https://console.groq.com/docs/models',
};

describe('codeSnippets', () => {
  it('maps provider names to expected API key env vars', () => {
    expect(getProviderEnvVar('Groq')).toBe('GROQ_API_KEY');
    expect(getProviderEnvVar('OpenRouter')).toBe('OPENROUTER_API_KEY');
    expect(getProviderEnvVar('Google AI Studio')).toBe('GEMINI_API_KEY');
    expect(getProviderEnvVar('GitHub Models')).toBe('GITHUB_TOKEN');
  });

  it('generates valid cURL, Python, and JSON snippets with normalized base_url', () => {
    const curl = generateCurlSnippet(sampleModel);
    expect(curl).toContain('https://api.groq.com/openai/v1/chat/completions');
    expect(curl).toContain('$GROQ_API_KEY');
    expect(curl).toContain('llama-3.3-70b-versatile');

    const py = generatePythonSnippet(sampleModel);
    expect(py).toContain('base_url="https://api.groq.com/openai/v1"');
    expect(py).toContain('os.environ.get("GROQ_API_KEY")');

    const parsed = JSON.parse(generateCodingToolJson(sampleModel));
    expect(parsed.continue_dev_config.model).toBe('llama-3.3-70b-versatile');
    expect(parsed.cline_or_cursor_openai_compatible.openAiBaseUrl).toBe('https://api.groq.com/openai/v1');
  });

  it('formats context length cleanly', () => {
    expect(formatContextLength(1048576)).toBe('1.0M');
    expect(formatContextLength(131072)).toBe('131K');
    expect(formatContextLength(0)).toBe('N/A');
  });

  it('generates .env.example for composed $0 stack', () => {
    const db: CloudService = {
      id: 'neon-postgres',
      name: 'Neon',
      category: 'Database',
      sub_type: 'PostgreSQL',
      free_tier_summary: '0.5GB',
      requires_card: false,
      has_sleep: true,
      sleep_note: '5m',
      url: 'https://neon.tech',
      env_var_name: 'DATABASE_URL',
      tags: ['postgres'],
    };

    const env = generateStackEnvExample({
      frontend: null,
      backend: null,
      database: db,
      llm: sampleModel,
    });

    expect(env).toContain('DATABASE_URL="postgresql://');
    expect(env).toContain('LLM_MODEL_ID="llama-3.3-70b-versatile"');
    expect(env).toContain('GROQ_API_KEY=');
  });
});
