import { useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  ExternalLink,
  MoonStar,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { CloudCategory, CloudService, CloudStatusDataset, Language } from '../types/radar';
import { getBoolParam, getStringParam, updateUrlParams } from '../utils/urlState';

interface CloudDirectoryProps {
  services: CloudService[];
  statusData: CloudStatusDataset | null;
  lang: Language;
}

const CATEGORIES: ('ALL' | CloudCategory)[] = [
  'ALL',
  'Frontend Hosting',
  'Backend Hosting',
  'Database',
  'Storage & Auth',
];

export function CloudDirectory({ services, statusData, lang }: CloudDirectoryProps) {
  const t = TRANSLATIONS[lang];
  const [category, setCategory] = useState<'ALL' | CloudCategory>(() => {
    const raw = getStringParam('cat', 'ALL');
    return (CATEGORIES as string[]).includes(raw) ? (raw as 'ALL' | CloudCategory) : 'ALL';
  });
  const [search, setSearch] = useState(() => getStringParam('cq', ''));
  const [onlyNoCard, setOnlyNoCard] = useState(() => getBoolParam('nocard'));
  const [onlyNoSleep, setOnlyNoSleep] = useState(() => getBoolParam('nosleep'));
  const [onlyPostgres, setOnlyPostgres] = useState(() => getBoolParam('pg'));
  const [onlyCustomDomain, setOnlyCustomDomain] = useState(() => getBoolParam('domain'));

  useEffect(() => {
    updateUrlParams({
      cat: category === 'ALL' ? null : category,
      cq: search.trim() || null,
      nocard: onlyNoCard || null,
      nosleep: onlyNoSleep || null,
      pg: onlyPostgres || null,
      domain: onlyCustomDomain || null,
    });
  }, [category, search, onlyNoCard, onlyNoSleep, onlyPostgres, onlyCustomDomain]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((svc) => {
      if (category !== 'ALL' && svc.category !== category) return false;
      if (onlyNoCard && svc.requires_card) return false;
      if (onlyNoSleep && svc.has_sleep) return false;
      if (onlyPostgres && !svc.tags.includes('postgres') && !svc.sub_type.toLowerCase().includes('postgres')) {
        return false;
      }
      if (onlyCustomDomain && !svc.tags.includes('custom-domain')) return false;
      if (q) {
        const hay = `${svc.name} ${svc.sub_type} ${svc.free_tier_summary} ${svc.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [services, category, search, onlyNoCard, onlyNoSleep, onlyPostgres, onlyCustomDomain]);

  return (
    <section className="space-y-4">
      {/* Survival Filters Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {t.cloud.categories[cat]}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.cloud.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Prominent Survival Toggles */}
        <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setOnlyNoCard((v) => !v)}
            className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
              onlyNoCard
                ? 'border-emerald-500 bg-emerald-50/90 ring-1 ring-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-500/15'
                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 dark:border-slate-700 dark:bg-slate-950/60 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  onlyNoCard
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                }`}
              >
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.cloud.noCardTitle}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.cloud.noCardDesc}
                </div>
              </div>
            </div>
            <span
              className={`ml-2 inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
                onlyNoCard ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start dark:bg-slate-700'
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyNoSleep((v) => !v)}
            className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
              onlyNoSleep
                ? 'border-indigo-500 bg-indigo-50/90 ring-1 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-500/15'
                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 dark:border-slate-700 dark:bg-slate-950/60 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  onlyNoSleep
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                }`}
              >
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.cloud.noSleepTitle}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.cloud.noSleepDesc}
                </div>
              </div>
            </div>
            <span
              className={`ml-2 inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
                onlyNoSleep ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start dark:bg-slate-700'
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow" />
            </span>
          </button>
        </div>

        {/* Secondary quick tags + count */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyPostgres((v) => !v)}
              className={`rounded-full border px-3 py-1 font-medium transition ${
                onlyPostgres
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {t.cloud.postgresFilter}
            </button>
            <button
              type="button"
              onClick={() => setOnlyCustomDomain((v) => !v)}
              className={`rounded-full border px-3 py-1 font-medium transition ${
                onlyCustomDomain
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {t.cloud.customDomainFilter}
            </button>
          </div>

          <span className="text-slate-500 dark:text-slate-400">
            {t.cloud.showingCount(filtered.length, services.length)}
          </span>
        </div>
      </div>

      {/* Services Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.cloud.emptyState}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((svc) => {
            const health = statusData?.services?.[svc.id];
            const status = health?.status ?? 'alive';
            const dotClass =
              status === 'alive'
                ? 'bg-emerald-500'
                : status === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-rose-500';
            const statusTitle = health
              ? `${status.toUpperCase()} — ${health.note} (${health.latency_ms}ms)`
              : t.cloud.statusUnknown;

            return (
              <article
                key={svc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {svc.category}
                      </span>
                      <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                        {svc.name}
                      </h3>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {svc.sub_type}
                      </p>
                    </div>

                    <div
                      title={statusTitle}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                      <span>
                        {status === 'alive'
                          ? t.cloud.statusOnline
                          : status === 'warning'
                            ? t.cloud.statusCheck
                            : t.cloud.statusDown}
                      </span>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {!svc.requires_card ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                        <ShieldCheck className="h-3 w-3" />
                        {t.cloud.badgeNoCard}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30">
                        <CreditCard className="h-3 w-3" />
                        {t.cloud.badgeCardRequired}
                      </span>
                    )}

                    {!svc.has_sleep ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30">
                        <Zap className="h-3 w-3" />
                        {t.cloud.badgeNoSleep}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
                        <MoonStar className="h-3 w-3" />
                        {t.cloud.badgeHasSleep}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {svc.free_tier_summary}
                  </p>

                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-950/70 dark:text-slate-400">
                    {svc.sleep_note}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {svc.env_var_name}
                  </code>
                  <a
                    href={svc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    {t.cloud.viewPricing}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
