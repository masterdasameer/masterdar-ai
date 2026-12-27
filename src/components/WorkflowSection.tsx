import { useEffect, useState } from 'react';
import { Check, CheckSquare, Copy, Download, Square } from 'lucide-react';
import { ARCHITECTURE_STEPS, SECURITY_CHECKLIST } from '../config/projects';
import { UI_COPY, formatNumber, type Locale } from '../data/copy';
import { getRepoFile, triggerFileDownload } from '../data/repoFiles';

interface WorkflowSectionProps {
  locale: Locale;
}

const WORKFLOW_OPTIONS = [
  { path: 'workflows/masterdar-hub.json', label: 'masterdar-hub.json' },
  { path: 'workflows/weather-history.json', label: 'weather-history.json' },
  { path: 'workflows/image-search.json', label: 'image-search.json' },
];

export function WorkflowSection({ locale }: WorkflowSectionProps) {
  const copy = UI_COPY[locale].workflows;
  const [selectedPath, setSelectedPath] = useState(WORKFLOW_OPTIONS[0].path);
  const [copied, setCopied] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('masterdar_security_checks');
      return stored ? (JSON.parse(stored) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('masterdar_security_checks', JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const activeFile = getRepoFile(selectedPath);
  const rawJson = activeFile?.content || '{}';

  let parsedCreds: string[] = [];
  try {
    const parsed = JSON.parse(rawJson) as { requiredCredentials?: string[] };
    if (Array.isArray(parsed.requiredCredentials)) {
      parsedCreds = parsed.requiredCredentials;
    }
  } catch {
    parsedCreds = [];
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section id="workflows" className="py-20 sm:py-24 border-t border-white/[0.07]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            {copy.heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            {copy.subheading}
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-white/[0.08]">
          {ARCHITECTURE_STEPS.map((step) => (
            <li
              key={step.number}
              className="py-7 pr-6 border-b border-white/[0.08] flex flex-col gap-1.5"
            >
              <span className="font-mono text-xs text-[#f5b82e] tabular-nums">
                {formatNumber(step.number, locale)}
              </span>
              <h3 className="font-display text-lg font-semibold text-ink">
                {locale === 'bn' ? step.bengaliTitle : step.title}
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {locale === 'bn' ? step.bengaliDetail : step.detail}
              </p>
            </li>
          ))}
        </ol>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 surface-obsidian rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold text-ink">
                  {copy.viewerHeading}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">{copy.viewerNote}</p>
              </div>
              <div className="flex items-center gap-1 p-1 surface-well rounded-lg">
                {WORKFLOW_OPTIONS.map((opt) => (
                  <button
                    key={opt.path}
                    type="button"
                    onClick={() => setSelectedPath(opt.path)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedPath === opt.path
                        ? 'tab-keycap-active'
                        : 'text-ink-muted hover:text-ink-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-5 py-3 bg-black/25 border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-ink-secondary">
                <span className="text-ink-muted">{copy.credentialsLabel}: </span>
                <span className="font-medium text-ink">
                  {parsedCreds.length > 0 ? parsedCreds.join(' · ') : 'None'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer btn-graphite"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#f5b82e]" />
                      {copy.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {copy.copyJson}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      activeFile?.fileName || 'workflow.json',
                      rawJson,
                      'application/json;charset=utf-8'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer btn-anodized"
                >
                  <Download className="w-3.5 h-3.5" />
                  {copy.downloadJson}
                </button>
              </div>
            </div>

            <div className="p-3">
              <pre className="p-4 rounded-xl code-screen text-xs font-mono overflow-x-auto leading-relaxed max-h-[360px]">
                {rawJson}
              </pre>
            </div>
          </div>

          <div className="lg:col-span-5 surface-obsidian rounded-2xl p-6">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <h3 className="font-display text-lg font-semibold text-ink">
                {copy.securityHeading}
              </h3>
              <span className="font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap shrink-0">
                {formatNumber(checkedIds.length, locale)}/
                {formatNumber(SECURITY_CHECKLIST.length, locale)} {copy.securityProgress}
              </span>
            </div>

            <ul className="divide-y divide-white/[0.07]">
              {SECURITY_CHECKLIST.map((item) => {
                const isChecked = checkedIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      className="w-full py-3.5 flex items-start gap-3 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 mt-0.5 text-[#f5b82e] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 mt-0.5 text-ink-muted group-hover:text-ink shrink-0" />
                      )}
                      <span
                        className={`text-sm leading-relaxed transition-colors ${
                          isChecked
                            ? 'text-ink-muted line-through'
                            : 'text-ink-secondary group-hover:text-ink'
                        }`}
                      >
                        {locale === 'bn' ? item.bengaliLabel : item.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
