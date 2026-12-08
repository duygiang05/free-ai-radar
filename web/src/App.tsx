import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { ChangelogFeed } from './components/ChangelogFeed';
import { CloudDirectory } from './components/CloudDirectory';
import { ConfigModal } from './components/ConfigModal';
import { LaptopFitCheck } from './components/LaptopFitCheck';
import { LlmTable } from './components/LlmTable';
import { Navbar } from './components/Navbar';
import { StackComposer } from './components/StackComposer';
import { TRANSLATIONS } from './i18n/translations';
import type {
  ChangelogDataset,
  CloudService,
  CloudStatusDataset,
  Language,
  LlmDataset,
  LlmModel,
  LocalModel,
  TabId,
  ThemeMode,
} from './types/radar';
import {
  parseChangelogDataset,
  parseCloudServices,
  parseCloudStatusDataset,
  parseLlmDataset,
  parseLocalModels,
} from './utils/schemaValidator';
import { getLangFromUrl, getTabFromUrl, updateUrlParams } from './utils/urlState';

const THEME_STORAGE_KEY = 'free-ai-cloud-radar-theme';
const LANG_STORAGE_KEY = 'free-ai-cloud-radar-lang';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'en';
  const fromUrl = getLangFromUrl();
  if (fromUrl) return fromUrl;
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  // English is the default international language unless user switches to VI
  return saved === 'vi' ? 'vi' : 'en';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>(() => getTabFromUrl());
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLang] = useState<Language>(getInitialLang);

  const [llmData, setLlmData] = useState<LlmDataset | null>(null);
  const [cloudServices, setCloudServices] = useState<CloudService[]>([]);
  const [cloudStatus, setCloudStatus] = useState<CloudStatusDataset | null>(null);
  const [localModels, setLocalModels] = useState<LocalModel[]>([]);
  const [changelog, setChangelog] = useState<ChangelogDataset | null>(null);

  const [loading, setLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  const [selectedConfigModel, setSelectedConfigModel] = useState<LlmModel | null>(null);
  const [llmJumpSearch, setLlmJumpSearch] = useState<string>('');

  const t = TRANSLATIONS[lang];

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    updateUrlParams({ tab: tab === 'llm' ? null : tab });
  };

  const handleLangChange = (nextLang: Language) => {
    setLang(nextLang);
    window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    updateUrlParams({ lang: nextLang === 'en' ? null : nextLang });
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    let cancelled = false;

    async function fetchJson<T>(url: string, fallback: T): Promise<T> {
      try {
        const res = await fetch(url);
        if (!res.ok) return fallback;
        return (await res.json()) as T;
      } catch {
        return fallback;
      }
    }

    async function loadAll() {
      setLoading(true);
      setHasLoadError(false);
      try {
        const [rawLlm, rawCloud, rawStatus, rawLocal, rawLog] = await Promise.all([
          fetchJson<unknown>('./data/generated/llm_models.json', null),
          fetchJson<unknown>('./data/cloud_services.json', []),
          fetchJson<unknown>('./data/generated/cloud_status.json', null),
          fetchJson<unknown>('./data/local_models.json', []),
          fetchJson<unknown>('./data/generated/changelog.json', null),
        ]);

        if (cancelled) return;

        const llm = parseLlmDataset(rawLlm);
        const cloud = parseCloudServices(rawCloud);
        const status = parseCloudStatusDataset(rawStatus);
        const local = parseLocalModels(rawLocal);
        const log = parseChangelogDataset(rawLog);

        if (!llm && cloud.length === 0) {
          setHasLoadError(true);
        }

        setLlmData(llm);
        setCloudServices(cloud);
        setCloudStatus(status);
        setLocalModels(local);
        setChangelog(log);
      } catch {
        if (!cancelled) {
          setHasLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const llmModels = llmData?.models ?? [];

  const stats = useMemo(
    () => ({
      totalLlms: llmModels.length,
      newLlms: llmModels.filter((m) => m.is_new).length,
      noCardCloud: cloudServices.filter((c) => !c.requires_card).length,
      totalCloud: cloudServices.length,
      updatedAt: llmData?.updated_at ?? cloudStatus?.checked_at ?? '',
    }),
    [llmModels, cloudServices, llmData?.updated_at, cloudStatus?.checked_at],
  );

  const handleOpenCloudFallback = (fallbackModel: LlmModel) => {
    setLlmJumpSearch(fallbackModel.name);
    handleTabChange('llm');
    setSelectedConfigModel(fallbackModel);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        lang={lang}
        onLangChange={handleLangChange}
        stats={stats}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
            <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
              {t.common.loading}
            </p>
          </div>
        ) : hasLoadError ? (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">{t.common.loadErrorTitle}</p>
              <p className="mt-1 text-xs">{t.common.loadErrorMessage}</p>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'llm' && (
              <LlmTable
                models={llmModels}
                lang={lang}
                initialSearch={llmJumpSearch}
                onClearInitialSearch={() => setLlmJumpSearch('')}
                onSelectConfig={setSelectedConfigModel}
              />
            )}

            {activeTab === 'cloud' && (
              <CloudDirectory services={cloudServices} statusData={cloudStatus} lang={lang} />
            )}

            {activeTab === 'laptop' && (
              <LaptopFitCheck
                localModels={localModels}
                cloudModels={llmModels}
                lang={lang}
                onOpenCloudFallback={handleOpenCloudFallback}
              />
            )}

            {activeTab === 'composer' && (
              <StackComposer cloudServices={cloudServices} llmModels={llmModels} lang={lang} />
            )}

            {activeTab === 'changelog' && <ChangelogFeed changelog={changelog} lang={lang} />}
          </>
        )}
      </main>

      <footer className="mt-10 border-t border-slate-200/80 bg-white/70 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p>{t.common.footerLead}</p>
          <p className="mt-1">{t.common.footerSub}</p>
        </div>
      </footer>

      <ConfigModal
        model={selectedConfigModel}
        lang={lang}
        onClose={() => setSelectedConfigModel(null)}
      />
    </div>
  );
}
