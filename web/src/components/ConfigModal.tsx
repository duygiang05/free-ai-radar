import { useEffect, useState } from 'react';
import { Check, Code2, Copy, ExternalLink, Terminal, Wrench, X } from 'lucide-react';
import type { LlmModel } from '../types/radar';
import {
  formatContextLength,
  generateCodingToolJson,
  generateCurlSnippet,
  generatePythonSnippet,
  getProviderEnvVar,
} from '../utils/codeSnippets';

interface ConfigModalProps {
  model: LlmModel | null;
  onClose: () => void;
}

type SnippetTab = 'curl' | 'python' | 'json';

export function ConfigModal({ model, onClose }: ConfigModalProps) {
  const [activeTab, setActiveTab] = useState<SnippetTab>('curl');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!model) return;
    setActiveTab('curl');
    setCopied(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [model, onClose]);

  if (!model) return null;

  const snippet =
    activeTab === 'curl'
      ? generateCurlSnippet(model)
      : activeTab === 'python'
        ? generatePythonSnippet(model)
        : generateCodingToolJson(model);

  const envVar = getProviderEnvVar(model.provider);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for non-HTTPS local preview if clipboard API is restricted
      const textarea = document.createElement('textarea');
      textarea.value = snippet;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="config-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {model.provider}
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Context: {formatContextLength(model.context_length)}
              </span>
              {model.is_new && (
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  NEW
                </span>
              )}
            </div>
            <h3
              id="config-modal-title"
              className="mt-1 truncate text-lg font-bold text-slate-900 dark:text-white"
            >
              {model.name}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400 break-all">
              {model.model_id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Snippet tabs + Copy button */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-6 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('curl');
                setCopied(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === 'curl'
                  ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-indigo-300 dark:ring-slate-700'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              cURL
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('python');
                setCopied(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === 'python'
                  ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-indigo-300 dark:ring-slate-700'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Python (OpenAI SDK)
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('json');
                setCopied(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === 'json'
                  ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-indigo-300 dark:ring-slate-700'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              Cline / Continue JSON
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Đã copy!' : 'Copy 1 chạm'}
          </button>
        </div>

        {/* Code viewer */}
        <div className="p-6">
          <pre className="max-h-[380px] overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-700 dark:bg-slate-950">
            <code>{snippet}</code>
          </pre>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <div>
              Cần tạo khóa miễn phí và đặt biến môi trường{' '}
              <code className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {envVar}
              </code>
              . Hạn mức: <span className="font-medium text-slate-800 dark:text-slate-200">{model.rate_limit}</span>
            </div>

            {model.docs_url && (
              <a
                href={model.docs_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Lấy API Key &amp; Docs
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
