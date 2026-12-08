import { Calendar, ExternalLink, MinusCircle, PlusCircle, Sparkles } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { ChangelogDataset, Language } from '../types/radar';
import { formatContextLength } from '../utils/codeSnippets';

interface ChangelogFeedProps {
  changelog: ChangelogDataset | null;
  lang: Language;
}

export function ChangelogFeed({ changelog, lang }: ChangelogFeedProps) {
  const t = TRANSLATIONS[lang];
  const events = changelog?.events ?? [];

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm text-slate-600 dark:text-slate-400">{t.changelog.emptyState}</p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.changelog.title}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.changelog.subtitle}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {t.changelog.eventCount(events.length)}
          </span>
        </div>
      </div>

      <div className="relative space-y-4 before:absolute before:left-5 before:top-4 before:bottom-4 before:w-px before:bg-slate-200 dark:before:bg-slate-800">
        {events.map((evt) => (
          <article
            key={evt.id}
            className="relative ml-12 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="absolute -left-9 top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-indigo-600 bg-white dark:border-indigo-400 dark:bg-slate-900" />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Calendar className="h-3 w-3" />
                  {evt.date}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Sparkles className="h-3 w-3" />
                  {evt.event_type === 'initial_sync'
                    ? t.changelog.initialSyncBadge
                    : t.changelog.autoDiffBadge}
                </span>
              </div>

              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {t.changelog.totalActive}{' '}
                <strong className="text-slate-900 dark:text-white">{evt.total_models}</strong>
              </span>
            </div>

            <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">{evt.summary}</p>

            {evt.added.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <PlusCircle className="h-4 w-4" />
                  {evt.event_type === 'initial_sync'
                    ? t.changelog.initialAddedHeading(evt.added.length)
                    : t.changelog.diffAddedHeading(evt.added.length)}
                </div>
                <div className="flex flex-wrap gap-2">
                  {evt.added.map((m) => (
                    <a
                      key={m.id}
                      href={m.docs_url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20"
                    >
                      <span>{m.name}</span>
                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                        ({m.provider}
                        {m.context_length ? ` · ${formatContextLength(m.context_length)}` : ''})
                      </span>
                      {m.docs_url && <ExternalLink className="h-3 w-3 opacity-70" />}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {evt.removed.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  <MinusCircle className="h-4 w-4" />
                  {t.changelog.removedHeading(evt.removed.length)}
                </div>
                <div className="flex flex-wrap gap-2">
                  {evt.removed.map((m) => (
                    <span
                      key={m.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/80 px-2.5 py-1 text-xs font-medium text-rose-800 line-through dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                    >
                      {m.name} ({m.provider})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
