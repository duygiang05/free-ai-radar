import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Layers,
  MoonStar,
  Sparkles,
} from 'lucide-react';
import type { CloudService, LlmModel } from '../types/radar';
import { generateStackEnvExample } from '../utils/codeSnippets';
import { getStringParam, updateUrlParams } from '../utils/urlState';

interface StackComposerProps {
  cloudServices: CloudService[];
  llmModels: LlmModel[];
}

export function StackComposer({ cloudServices, llmModels }: StackComposerProps) {
  const frontends = useMemo(
    () => cloudServices.filter((s) => s.category === 'Frontend Hosting'),
    [cloudServices],
  );
  const backends = useMemo(
    () => cloudServices.filter((s) => s.category === 'Backend Hosting'),
    [cloudServices],
  );
  const databases = useMemo(
    () => cloudServices.filter((s) => s.category === 'Database'),
    [cloudServices],
  );

  const [frontendId, setFrontendId] = useState<string>(() => getStringParam('fe', ''));
  const [backendId, setBackendId] = useState<string>(() => getStringParam('be', ''));
  const [databaseId, setDatabaseId] = useState<string>(() => getStringParam('db', ''));
  const [llmId, setLlmId] = useState<string>(() => getStringParam('llm', ''));
  const [copied, setCopied] = useState(false);

  // Initialize defaults once datasets arrive (validating any ID from URL)
  useEffect(() => {
    if ((!frontendId || !frontends.some((f) => f.id === frontendId)) && frontends[0]) {
      setFrontendId(frontends[0].id);
    }
    if ((!backendId || !backends.some((b) => b.id === backendId)) && backends[0]) {
      setBackendId(backends[0].id);
    }
    if ((!databaseId || !databases.some((d) => d.id === databaseId)) && databases[0]) {
      setDatabaseId(databases[0].id);
    }
    if ((!llmId || !llmModels.some((m) => m.id === llmId)) && llmModels[0]) {
      setLlmId(llmModels[0].id);
    }
  }, [frontends, backends, databases, llmModels, frontendId, backendId, databaseId, llmId]);

  useEffect(() => {
    if (!frontendId && !backendId && !databaseId && !llmId) return;
    updateUrlParams({
      fe: frontendId || null,
      be: backendId || null,
      db: databaseId || null,
      llm: llmId || null,
    });
  }, [frontendId, backendId, databaseId, llmId]);

  const selectedFrontend = frontends.find((f) => f.id === frontendId) ?? null;
  const selectedBackend = backends.find((b) => b.id === backendId) ?? null;
  const selectedDatabase = databases.find((d) => d.id === databaseId) ?? null;
  const selectedLlm = llmModels.find((m) => m.id === llmId) ?? null;

  const selectedCloudParts = [selectedFrontend, selectedBackend, selectedDatabase].filter(
    (s): s is CloudService => Boolean(s),
  );

  const sleepWarnings = selectedCloudParts.filter((s) => s.has_sleep);
  const cardWarnings = selectedCloudParts.filter((s) => s.requires_card);

  const envContent = useMemo(
    () =>
      generateStackEnvExample({
        frontend: selectedFrontend,
        backend: selectedBackend,
        database: selectedDatabase,
        llm: selectedLlm,
      }),
    [selectedFrontend, selectedBackend, selectedDatabase, selectedLlm],
  );

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(envContent);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = envContent;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadEnv = () => {
    const blob = new Blob([envContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '.env.example';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="grid gap-5 lg:grid-cols-12">
      {/* Left: 4-Piece Selector */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Chọn 4 mảnh ghép cho Stack $0/tháng
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tất cả lựa chọn được đồng bộ trực tiếp từ dữ liệu thật của Radar.
          </p>

          <div className="mt-5 space-y-4">
            {/* Frontend */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                1. Frontend Hosting
              </label>
              <select
                value={frontendId}
                onChange={(e) => setFrontendId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {frontends.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.sub_type}
                  </option>
                ))}
              </select>
            </div>

            {/* Backend */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                2. Backend Hosting
              </label>
              <select
                value={backendId}
                onChange={(e) => setBackendId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {backends.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.has_sleep ? '(Có ngủ đông)' : '(No-Sleep)'} {s.requires_card ? '· Cần thẻ' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Database */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                3. Database Free Tier
              </label>
              <select
                value={databaseId}
                onChange={(e) => setDatabaseId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {databases.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.sub_type}) {s.has_sleep ? '· Có ngủ đông' : '· No-Sleep'}
                  </option>
                ))}
              </select>
            </div>

            {/* LLM API */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                4. Free LLM API
              </label>
              <select
                value={llmId}
                onChange={(e) => setLlmId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {llmModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.provider})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preset Quick Combos */}
          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Combo gợi ý 1 chạm
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setFrontendId('cloudflare-pages');
                  setBackendId('cloudflare-workers');
                  setDatabaseId('turso-libsql');
                  const groq = llmModels.find((m) => m.provider === 'Groq') ?? llmModels[0];
                  if (groq) setLlmId(groq.id);
                }}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                Zero-Sleep &amp; Zero-Card
              </button>
              <button
                type="button"
                onClick={() => {
                  setFrontendId('vercel-hobby');
                  setBackendId('render-free');
                  setDatabaseId('neon-postgres');
                  const gemini = llmModels.find((m) => m.provider === 'Google AI Studio') ?? llmModels[0];
                  if (gemini) setLlmId(gemini.id);
                }}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
              >
                Đồ án Full-stack Postgres
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Blueprint Summary + Bottleneck Checks + .env.example */}
      <div className="space-y-4 lg:col-span-7">
        {/* Architecture Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                <Sparkles className="h-3 w-3" />
                Chi phí ước tính: $0 / tháng
              </span>
              <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                Thẻ Kiến Trúc Stack của bạn
              </h3>
            </div>
          </div>

          {/* 4-tier visual summary */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Frontend</div>
              <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                {selectedFrontend?.name ?? '—'}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {selectedFrontend?.free_tier_summary}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Backend</div>
              <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                {selectedBackend?.name ?? '—'}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {selectedBackend?.free_tier_summary}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Database</div>
              <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                {selectedDatabase?.name ?? '—'}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {selectedDatabase?.free_tier_summary}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Free LLM API</div>
              <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                {selectedLlm?.name ?? '—'}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {selectedLlm ? `${selectedLlm.provider} · ${selectedLlm.rate_limit}` : ''}
              </div>
            </div>
          </div>

          {/* Bottleneck & Risk Analysis */}
          <div className="mt-4 space-y-2">
            {sleepWarnings.length === 0 && cardWarnings.length === 0 ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <strong>Kiến trúc tối ưu sinh tồn:</strong> Không thành phần nào bị ngủ đông (No-Sleep) và hoàn toàn không yêu cầu thẻ tín dụng (No-Card).
                </div>
              </div>
            ) : (
              <>
                {sleepWarnings.map((svc) => (
                  <div
                    key={`sleep-${svc.id}`}
                    className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                  >
                    <MoonStar className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                      <strong>Cảnh báo ngủ đông ({svc.name}):</strong> {svc.sleep_note}
                    </div>
                  </div>
                ))}

                {cardWarnings.map((svc) => (
                  <div
                    key={`card-${svc.id}`}
                    className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                  >
                    <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <div>
                      <strong>Yêu cầu thẻ Visa/Master ({svc.name}):</strong> Cần xác minh thẻ khi khởi tạo tài khoản. Nếu không có thẻ, hãy đổi sang dịch vụ có nhãn No-Card.
                    </div>
                  </div>
                ))}
              </>
            )}

            {selectedLlm && (
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <strong>Lưu ý Rate Limit AI:</strong> {selectedLlm.name} có giới hạn{' '}
                  <span className="font-medium text-slate-800 dark:text-slate-200">{selectedLlm.rate_limit}</span>. Nên thêm retry/fallback sang provider miễn phí thứ 2 nếu gặp HTTP 429.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* .env.example Generator */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
              .env.example
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadEnv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                Tải file
              </button>
              <button
                type="button"
                onClick={handleCopyEnv}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition ${
                  copied ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Đã copy .env.example' : 'Copy .env.example'}
              </button>
            </div>
          </div>

          <div className="p-4">
            <pre className="max-h-[340px] overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-700 dark:bg-slate-950">
              <code>{envContent}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
