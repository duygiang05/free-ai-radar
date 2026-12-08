import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CloudLightning,
  Copy,
  Cpu,
  HardDrive,
  OctagonX,
  Terminal,
} from 'lucide-react';
import type { LlmModel, LocalModel } from '../types/radar';
import { getNumberParam, getStringParam, updateUrlParams } from '../utils/urlState';
import {
  evaluateLocalModelFit,
  RAM_OPTIONS,
  VRAM_OPTIONS,
  type FitStatus,
} from '../utils/vramCalculator';

interface LaptopFitCheckProps {
  localModels: LocalModel[];
  cloudModels: LlmModel[];
  onOpenCloudFallback: (model: LlmModel) => void;
}

export function LaptopFitCheck({
  localModels,
  cloudModels,
  onOpenCloudFallback,
}: LaptopFitCheckProps) {
  const [ramGb, setRamGb] = useState<number>(() => getNumberParam('ram', 16, RAM_OPTIONS));
  const [vramGb, setVramGb] = useState<number>(() =>
    getNumberParam(
      'vram',
      6,
      VRAM_OPTIONS.map((v) => v.value),
    ),
  );
  const [statusFilter, setStatusFilter] = useState<'all' | FitStatus>(() => {
    const raw = getStringParam('fit', 'all');
    return raw === 'smooth' || raw === 'playable' || raw === 'overloaded' ? raw : 'all';
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    updateUrlParams({
      ram: ramGb,
      vram: vramGb,
      fit: statusFilter === 'all' ? null : statusFilter,
    });
  }, [ramGb, vramGb, statusFilter]);

  const evaluations = useMemo(
    () => localModels.map((m) => evaluateLocalModelFit(m, ramGb, vramGb, cloudModels)),
    [localModels, ramGb, vramGb, cloudModels],
  );

  const counts = useMemo(
    () => ({
      smooth: evaluations.filter((e) => e.status === 'smooth').length,
      playable: evaluations.filter((e) => e.status === 'playable').length,
      overloaded: evaluations.filter((e) => e.status === 'overloaded').length,
    }),
    [evaluations],
  );

  const visible = useMemo(() => {
    if (statusFilter === 'all') return evaluations;
    return evaluations.filter((e) => e.status === statusFilter);
  }, [evaluations, statusFilter]);

  const handleCopyCommand = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = cmd;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
  };

  return (
    <section className="space-y-5">
      {/* Hardware Selector Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Chọn cấu hình Laptop / PC của bạn
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hệ thống tự tính mức lượng tử hóa (Q4_K_M / Q8_0), lệnh Ollama 1 chạm và gợi ý Free Cloud API nếu quá tải.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Cpu className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            {ramGb}GB RAM · {vramGb === 0 ? 'iGPU / CPU' : `${vramGb}GB VRAM`}
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* RAM selector */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <HardDrive className="h-3.5 w-3.5" />
              Dung lượng RAM hệ thống
            </div>
            <div className="grid grid-cols-4 gap-2">
              {RAM_OPTIONS.map((val) => {
                const active = ramGb === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRamGb(val)}
                    className={`rounded-lg border py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {val} GB
                  </button>
                );
              })}
            </div>
          </div>

          {/* GPU VRAM selector */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Cpu className="h-3.5 w-3.5" />
              Dung lượng GPU VRAM (RTX / Apple Unified)
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {VRAM_OPTIONS.map((opt) => {
                const active = vramGb === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setVramGb(opt.value)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Tất cả ({evaluations.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('smooth')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              statusFilter === 'smooth'
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Chạy mượt GPU ({counts.smooth})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('playable')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              statusFilter === 'playable'
                ? 'border-amber-500 bg-amber-500 text-white'
                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Chạy được CPU/RAM ({counts.playable})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('overloaded')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              statusFilter === 'overloaded'
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
            }`}
          >
            <OctagonX className="h-3.5 w-3.5" />
            Quá tải ({counts.overloaded})
          </button>
        </div>
      </div>

      {/* Model Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => {
          const { model, status, recommendedQuant, headline, detail, speedEstimate, fallbackModel } = item;
          const badgeStyle =
            status === 'smooth'
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
              : status === 'playable'
                ? 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30'
                : 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30';

          const isCopied = copiedId === model.id;

          return (
            <article
              key={model.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{model.name}</h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <span>{model.params_b}B params</span>
                      <span>·</span>
                      <span>Gợi ý: {recommendedQuant}</span>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${badgeStyle}`}
                  >
                    {headline}
                  </span>
                </div>

                {/* Hardware specs */}
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-950/70">
                  <div>
                    <span className="text-slate-400">VRAM tối thiểu</span>
                    <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {model.min_vram_gb} GB
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">RAM tối thiểu</span>
                    <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {model.min_ram_gb} GB
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{detail}</p>

                <div className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Tốc độ ước tính: <span className="font-mono text-slate-800 dark:text-slate-200">{speedEstimate}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {model.best_for.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                {/* Ollama Command Copy */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-900 px-3 py-2 text-slate-100 dark:border-slate-700 dark:bg-slate-950">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Terminal className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <code className="truncate font-mono text-[11px]">{model.ollama_cmd}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand(model.id, model.ollama_cmd)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-800 px-2 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-700"
                  >
                    {isCopied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {isCopied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                {/* Free Cloud API Fallback CTA when overloaded (or quick compare) */}
                {status === 'overloaded' && fallbackModel && (
                  <button
                    type="button"
                    onClick={() => onOpenCloudFallback(fallbackModel)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-left text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <CloudLightning className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        Dùng Free Cloud thay thế: {fallbackModel.name}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
