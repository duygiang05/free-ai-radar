import { useState } from 'react';
import {
  Check,
  Cloud,
  Cpu,
  Github,
  History,
  Layers,
  Moon,
  Radar,
  Send,
  Share2,
  Sparkles,
  Sun,
} from 'lucide-react';
import { GITHUB_REPO_URL, TELEGRAM_CHANNEL_URL } from '../constants/links';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, TabId, ThemeMode } from '../types/radar';

interface NavbarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  stats: {
    totalLlms: number;
    newLlms: number;
    noCardCloud: number;
    totalCloud: number;
    updatedAt: string;
  };
}

const TAB_ICONS: { id: TabId; icon: typeof Sparkles }[] = [
  { id: 'llm', icon: Sparkles },
  { id: 'cloud', icon: Cloud },
  { id: 'laptop', icon: Cpu },
  { id: 'composer', icon: Layers },
  { id: 'changelog', icon: History },
];

function formatUpdatedAt(iso: string, lang: Language, fallback: string): string {
  if (!iso) return fallback;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function Navbar({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  lang,
  onLangChange,
  stats,
}: NavbarProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const t = TRANSLATIONS[lang];

  const handleShareUrl = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  const formattedUpdated = formatUpdatedAt(stats.updatedAt, lang, t.nav.syncing);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/20">
              <Radar className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  Free AI &amp; Cloud Radar
                </span>
                <span className="hidden sm:inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  {t.common.zeroPerMonth}
                </span>
              </div>
              <p className="hidden md:block truncate text-xs text-slate-500 dark:text-slate-400">
                {t.nav.autoUpdated} <span className="font-mono">{formattedUpdated}</span>
              </p>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* EN / VI Language Switcher */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`rounded-md px-2 py-1 transition ${
                  lang === 'en'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLangChange('vi')}
                className={`rounded-md px-2 py-1 transition ${
                  lang === 'vi'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                VI
              </button>
            </div>

            <button
              type="button"
              onClick={handleShareUrl}
              title={t.nav.shareTitle}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                copiedUrl
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{copiedUrl ? t.nav.linkCopied : t.nav.share}</span>
            </button>

            {TELEGRAM_CHANNEL_URL && (
              <a
                href={TELEGRAM_CHANNEL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-700 transition hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20"
                title={t.nav.telegramTitle}
              >
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.nav.telegram}</span>
              </a>
            )}

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title={t.nav.githubTitle}
            >
              <Github className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? t.nav.switchToDark : t.nav.switchToLight}
              title={theme === 'light' ? t.nav.switchToDark : t.nav.switchToLight}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Live Stats strip */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-slate-100 py-2 text-xs text-slate-600 dark:border-slate-800/80 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">{stats.totalLlms}</strong> {t.nav.freeLlmStat}
              {stats.newLlms > 0 && (
                <span className="ml-1.5 rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  +{stats.newLlms} NEW
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">{stats.noCardCloud}</strong>/{stats.totalCloud} {t.nav.noCardCloudStat}
            </span>
          </div>

          <div className="md:hidden text-[11px] text-slate-500 dark:text-slate-400">
            {t.nav.updatedShort} <span className="font-mono">{formattedUpdated}</span>
          </div>
        </div>

        {/* 5 Tabs navigation */}
        <nav aria-label="Primary navigation" className="-mb-px flex gap-1 overflow-x-auto pt-1">
          {TAB_ICONS.map(({ id, icon: Icon }) => {
            const isActive = activeTab === id;
            const tabLabels = t.nav.tabs[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`group inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                  }`}
                />
                <span className="hidden sm:inline">{tabLabels.label}</span>
                <span className="sm:hidden">{tabLabels.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
