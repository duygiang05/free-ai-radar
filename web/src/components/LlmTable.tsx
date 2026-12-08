import { useEffect, useMemo, useState } from 'react';
import {
  Code2,
  ExternalLink,
  Eye,
  Filter,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import type { LlmModel } from '../types/radar';
import { formatContextLength } from '../utils/codeSnippets';
import { getBoolParam, getNumberParam, getStringParam, updateUrlParams } from '../utils/urlState';

interface LlmTableProps {
  models: LlmModel[];
  initialSearch?: string;
  onClearInitialSearch?: () => void;
  onSelectConfig: (model: LlmModel) => void;
}

export function LlmTable({
  models,
  initialSearch = '',
  onClearInitialSearch,
  onSelectConfig,
}: LlmTableProps) {
  const [search, setSearch] = useState(() => initialSearch || getStringParam('q', ''));
  const [provider, setProvider] = useState<string>(() => getStringParam('provider', 'ALL'));
  const [minContext, setMinContext] = useState<number>(() => getNumberParam('ctx', 0, [0, 32000, 128000]));
  const [onlyTools, setOnlyTools] = useState(() => getBoolParam('tools'));
  const [onlyVision, setOnlyVision] = useState(() => getBoolParam('vision'));
  const [onlyNew, setOnlyNew] = useState(() => getBoolParam('new'));

  // Sync external search (e.g. jump from Laptop Fit Check fallback)
  const effectiveSearch = initialSearch || search;

  useEffect(() => {
    updateUrlParams({
      q: effectiveSearch.trim() || null,
      provider: provider === 'ALL' ? null : provider,
      ctx: minContext > 0 ? minContext : null,
      tools: onlyTools || null,
      vision: onlyVision || null,
      new: onlyNew || null,
    });
  }, [effectiveSearch, provider, minContext, onlyTools, onlyVision, onlyNew]);

  const providers = useMemo(() => {
    const set = new Set<string>();
    models.forEach((m) => set.add(m.provider));
    return Array.from(set).sort();
  }, [models]);

  const filtered = useMemo(() => {
    const q = effectiveSearch.trim().toLowerCase();
    return models.filter((m) => {
      if (provider !== 'ALL' && m.provider !== provider) return false;
      if (minContext > 0 && (m.context_length || 0) < minContext) return false;
      if (onlyTools && !m.supports_tools) return false;
      if (onlyVision && !m.supports_vision) return false;
      if (onlyNew && !m.is_new) return false;

      if (q) {
        const haystack = `${m.name} ${m.model_id} ${m.provider} ${m.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [models, effectiveSearch, provider, minContext, onlyTools, onlyVision, onlyNew]);

  const handleSearchChange = (value: string) => {
    if (initialSearch && onClearInitialSearch) {
      onClearInitialSearch();
    }
    setSearch(value);
  };

  const resetFilters = () => {
    if (onClearInitialSearch) onClearInitialSearch();
    setSearch('');
    setProvider('ALL');
    setMinContext(0);
    setOnlyTools(false);
    setOnlyVision(false);
    setOnlyNew(false);
  };

  const hasActiveFilters =
    Boolean(effectiveSearch) ||
    provider !== 'ALL' ||
    minContext > 0 ||
    onlyTools ||
    onlyVision ||
    onlyNew;

  return (
    <section className="space-y-4">
      {/* Intro & Filters Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={effectiveSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Tìm model theo tên, model_id, provider hoặc tag (vd: coding, gemini, llama, qwen)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400"
            />
            {effectiveSearch && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="Lọc theo Provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-700 outline-none dark:text-slate-200"
              >
                <option value="ALL">Tất cả Providers ({providers.length})</option>
                {providers.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Lọc theo Context Length"
              value={minContext}
              onChange={(e) => setMinContext(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value={0}>Context: Tất cả</option>
              <option value={32000}>Context ≥ 32K</option>
              <option value={128000}>Context ≥ 128K</option>
            </select>
          </div>
        </div>

        {/* Quick toggle pills */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyTools((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                onlyTools
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              Supports Tools
            </button>

            <button
              type="button"
              onClick={() => setOnlyVision((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                onlyVision
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Vision (Ảnh)
            </button>

            <button
              type="button"
              onClick={() => setOnlyNew((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                onlyNew
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Chỉ hiện model NEW
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Hiển thị <strong className="text-slate-900 dark:text-white">{filtered.length}</strong> / {models.length} models
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Table (Desktop) & Cards (Mobile) */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Không tìm thấy Free LLM model nào khớp bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <th className="px-5 py-3">Model &amp; ID</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Context</th>
                  <th className="px-4 py-3">Khả năng</th>
                  <th className="px-4 py-3">Hạn mức (Free)</th>
                  <th className="px-5 py-3 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    className="transition hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {m.name}
                        </span>
                        {m.is_new && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                            NEW
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {m.model_id}
                      </div>
                      {m.tags.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {m.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <span className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {m.provider}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 align-top font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {formatContextLength(m.context_length)}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-wrap gap-1.5">
                        {m.supports_tools && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                            <Wrench className="h-3 w-3" />
                            Tools
                          </span>
                        )}
                        {m.supports_vision && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                            <Eye className="h-3 w-3" />
                            Vision
                          </span>
                        )}
                        {!m.supports_tools && !m.supports_vision && (
                          <span className="text-xs text-slate-400 dark:text-slate-500">Text</span>
                        )}
                      </div>
                    </td>

                    <td className="max-w-[210px] px-4 py-3.5 align-top text-xs text-slate-600 dark:text-slate-400">
                      {m.rate_limit}
                    </td>

                    <td className="px-5 py-3.5 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectConfig(m)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          Copy Config
                        </button>
                        {m.docs_url && (
                          <a
                            href={m.docs_url}
                            target="_blank"
                            rel="noreferrer"
                            title="Mở tài liệu model"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
            {filtered.map((m) => (
              <div key={m.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-900 dark:text-white">{m.name}</span>
                      {m.is_new && (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500 break-all">{m.model_id}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {formatContextLength(m.context_length)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {m.provider}
                  </span>
                  {m.supports_tools && (
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                      Tools
                    </span>
                  )}
                  {m.supports_vision && (
                    <span className="rounded-md bg-violet-50 px-2 py-0.5 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                      Vision
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">{m.rate_limit}</p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectConfig(m)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    Copy Config
                  </button>
                  {m.docs_url && (
                    <a
                      href={m.docs_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      Docs
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
