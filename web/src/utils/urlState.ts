import type { Language, TabId } from '../types/radar';

const VALID_TABS: readonly TabId[] = ['llm', 'cloud', 'laptop', 'composer', 'changelog'];

export function getLangFromUrl(search?: string): Language | null {
  const raw = getSearchParams(search).get('lang');
  if (raw === 'en' || raw === 'vi') return raw;
  return null;
}

export function getSearchParams(search?: string): URLSearchParams {
  if (typeof search === 'string') return new URLSearchParams(search);
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

export function getTabFromUrl(search?: string): TabId {
  const tab = getSearchParams(search).get('tab');
  if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
    return tab as TabId;
  }
  return 'llm';
}

export function getBoolParam(key: string, search?: string): boolean {
  const val = getSearchParams(search).get(key);
  return val === '1' || val === 'true';
}

export function getNumberParam(key: string, fallback: number, allowed?: readonly number[], search?: string): number {
  const raw = getSearchParams(search).get(key);
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  if (allowed && !allowed.includes(parsed)) return fallback;
  return parsed;
}

export function getStringParam(key: string, fallback = '', search?: string): string {
  return getSearchParams(search).get(key) ?? fallback;
}

export function updateUrlParams(updates: Record<string, string | number | boolean | null | undefined>): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);

  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined || value === '' || value === false) {
      params.delete(key);
    } else if (value === true) {
      params.set(key, '1');
    } else {
      params.set(key, String(value));
    }
  }

  const nextQuery = params.toString();
  const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', nextUrl);
}
