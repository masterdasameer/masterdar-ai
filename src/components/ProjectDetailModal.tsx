import { useEffect, useState } from 'react';
import { Check, Copy, Download, Github, Send, Trash2, X } from 'lucide-react';
import type { ProjectEntry } from '../config/projects';
import { STATUS_LABELS, UI_COPY, formatNumber, type Locale } from '../data/copy';
import { getRepoFile, triggerFileDownload } from '../data/repoFiles';

type DetailTab = 'overview' | 'workflow' | 'tester' | 'readme';

interface ProjectDetailModalProps {
  project: ProjectEntry | null;
  locale: Locale;
  onClose: () => void;
  onDeletePreview?: (id: string) => void;
}

export function ProjectDetailModal({
  project,
  locale,
  onClose,
  onDeletePreview,
}: ProjectDetailModalProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [webhookUrl, setWebhookUrl] = useState('');
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST'>('GET');
  const [payloadText, setPayloadText] = useState('{}');
  const [isSending, setIsSending] = useState(false);
  const [testerError, setTesterError] = useState<string | null>(null);
  const [testerResponse, setTesterResponse] = useState<{
    status: number;
    durationMs: number;
    body: string;
  } | null>(null);

  useEffect(() => {
    if (!project) return;
    setActiveTab('overview');
    setTesterError(null);
    setTesterResponse(null);
    setHttpMethod(project.httpMethod || 'GET');
    const savedUrl =
      localStorage.getItem(`masterdar_webhook_${project.id}`) || project.publicWebhookUrl || '';
    setWebhookUrl(savedUrl);
    setPayloadText(JSON.stringify(project.sampleRequest, null, 2));
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const m = UI_COPY[locale].modal;
  const wfCopy = UI_COPY[locale].workflows;
  const workflowFile = getRepoFile(project.workflowKey);
  const readmeFile = getRepoFile(project.readmeKey);
  const workflowContent =
    workflowFile?.content ||
    JSON.stringify(
      {
        name: `Masterdar AI — ${project.title} (Sanitized Blueprint)`,
        sanitized: true,
        requiredCredentials: project.requiredCredentials,
        notes: 'Create your workflow export file at ' + project.workflowExportPath,
      },
      null,
      2
    );
  const readmeContent =
    readmeFile?.content ||
    `# ${project.title}\n\n${project.description}\n\n## Path\n\`${project.path}\`\n\n## Required Credentials (Names Only)\n${
      project.requiredCredentials.length > 0
        ? project.requiredCredentials.map((c) => `- ${c}`).join('\n')
        : '- None documented yet'
    }`;

  const displayTitle =
    locale === 'bn' ? project.bengaliTitle || project.title : project.title;
  const displayDesc =
    locale === 'bn' ? project.bengaliDescription || project.description : project.description;
  const displayCategory =
    locale === 'bn' ? project.categoryBn || project.category : project.category;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleSendWebhook = async () => {
    setTesterError(null);
    setTesterResponse(null);

    const trimmedUrl = webhookUrl.trim();
    if (!trimmedUrl) {
      setTesterError(
        locale === 'bn'
          ? 'প্রথমে আপনার public HTTPS n8n webhook URL লিখুন।'
          : 'Enter a public HTTPS n8n webhook URL first.'
      );
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(trimmedUrl);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        throw new Error('Invalid protocol');
      }
    } catch {
      setTesterError(
        locale === 'bn'
          ? 'একটি বৈধ https:// অথবা http:// URL লিখুন।'
          : 'Please enter a valid https:// or http:// URL.'
      );
      return;
    }

    let parsedPayload: Record<string, unknown>;
    try {
      parsedPayload = JSON.parse(payloadText) as Record<string, unknown>;
    } catch {
      setTesterError(
        locale === 'bn'
          ? 'Request JSON ফরম্যাট সঠিক নয়। কমা ও কোটেশন পরীক্ষা করুন।'
          : 'Request body must be valid JSON.'
      );
      return;
    }

    localStorage.setItem(`masterdar_webhook_${project.id}`, trimmedUrl);
    setIsSending(true);
    const startTime = performance.now();

    try {
      let response: Response;
      if (httpMethod === 'GET') {
        const target = new URL(parsedUrl.toString());
        for (const [k, v] of Object.entries(parsedPayload)) {
          if (v !== undefined && v !== null) {
            target.searchParams.set(k, String(v));
          }
        }
        response = await fetch(target.toString(), {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
      } else {
        response = await fetch(parsedUrl.toString(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsedPayload),
        });
      }
      const durationMs = Math.round(performance.now() - startTime);
      const rawText = await response.text();
      let formattedBody = rawText;
      try {
        formattedBody = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        // raw text fallback
      }
      setTesterResponse({
        status: response.status,
        durationMs,
        body: formattedBody || '(Empty response body)',
      });
    } catch (err) {
      setTesterError(
        locale === 'bn'
          ? `অনুরোধ ব্যর্থ হয়েছে: ${err instanceof Error ? err.message : 'Network বা CORS ত্রুটি'}। webhook URL এবং n8n CORS সেটিংস যাচাই করুন।`
          : `Request failed: ${err instanceof Error ? err.message : 'Network or CORS error'}. Check webhook URL and n8n CORS settings.`
      );
    } finally {
      setIsSending(false);
    }
  };

  const tabs: { id: DetailTab; label: string }[] = [
    { id: 'overview', label: m.tabs.overview },
    { id: 'workflow', label: m.tabs.workflow },
    { id: 'tester', label: m.tabs.tester },
    { id: 'readme', label: m.tabs.readme },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="surface-obsidian rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
              <span>{displayCategory}</span>
              <span aria-hidden="true">·</span>
              <span>{STATUS_LABELS[locale][project.status]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{project.path}</span>
            </div>
            <h2
              id="project-modal-title"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink"
            >
              {displayTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={m.closeLabel}
            className="w-10 h-10 shrink-0 rounded-lg inline-flex items-center justify-center text-ink-secondary hover:text-ink btn-graphite cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-white/[0.08] flex items-center gap-1 overflow-x-auto bg-black/20">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#f5b82e] text-ink'
                    : 'border-transparent text-ink-muted hover:text-ink-secondary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'overview' && (
            <>
              <p className="text-[15px] leading-relaxed text-ink-secondary">{displayDesc}</p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 py-4 border-y border-white/[0.08] text-sm">
                <div>
                  <dt className="text-ink-muted text-xs">{m.projectDir}</dt>
                  <dd className="mt-1 font-mono text-ink break-all">{project.path}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted text-xs">{m.workflowExport}</dt>
                  <dd className="mt-1 font-mono text-ink break-all">
                    {project.workflowExportPath}
                  </dd>
                </div>
                {project.githubUrl && (
                  <div className="sm:col-span-2">
                    <dt className="text-ink-muted text-xs">GitHub Repository</dt>
                    <dd className="mt-1">
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-themed hover:underline break-all"
                      >
                        <Github className="w-3.5 h-3.5 shrink-0" />
                        {project.githubUrl}
                      </a>
                    </dd>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <dt className="text-ink-muted text-xs">{m.credentialsHeading}</dt>
                  <dd className="mt-1.5 text-ink">
                    {project.requiredCredentials.length > 0
                      ? project.requiredCredentials.join(' · ')
                      : m.noCreds}
                  </dd>
                </div>
              </dl>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-medium text-ink-muted mb-2">{m.sampleReq}</h3>
                  <pre className="p-4 rounded-xl surface-well text-xs font-mono text-[#d8e1ee] overflow-x-auto leading-relaxed">
                    {JSON.stringify(project.sampleRequest, null, 2)}
                  </pre>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-ink-muted mb-2">{m.sampleRes}</h3>
                  <pre className="p-4 rounded-xl surface-well text-xs font-mono text-[#d8e1ee] overflow-x-auto leading-relaxed">
                    {JSON.stringify(project.sampleResponse, null, 2)}
                  </pre>
                </div>
              </div>

              {project.isLocalPreview && onDeletePreview && (
                <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-ink-muted">{m.previewHint}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onDeletePreview(project.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-300 border border-red-400/25 bg-red-950/35 hover:bg-red-950/60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {m.removePreview}
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === 'workflow' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink-muted">{m.sanitizedNote}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('workflow', workflowContent)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer btn-graphite"
                  >
                    {copiedKey === 'workflow' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#f5b82e]" />
                        {wfCopy.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        {wfCopy.copyJson}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(
                        `${project.id}.json`,
                        workflowContent,
                        'application/json;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer btn-anodized"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {wfCopy.downloadJson}
                  </button>
                </div>
              </div>
              <pre className="p-4 rounded-xl surface-well text-[#dce4f0] text-xs font-mono overflow-x-auto leading-relaxed max-h-[50vh]">
                {workflowContent}
              </pre>
            </div>
          )}

          {activeTab === 'tester' && (
            <div className="space-y-5">
              <p className="text-sm text-ink-secondary leading-relaxed">{m.testerLead}</p>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="webhook-url-input"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    {m.webhookLabel}
                  </label>
                  <input
                    id="webhook-url-input"
                    type="url"
                    value={webhookUrl}
                    onChange={(event) => setWebhookUrl(event.target.value)}
                    placeholder="https://your-n8n-domain.example/webhook/..."
                    className="w-full px-3.5 py-2.5 text-sm font-mono surface-well rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="webhook-payload-input"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    {m.payloadLabel}
                  </label>
                  <textarea
                    id="webhook-payload-input"
                    rows={5}
                    value={payloadText}
                    onChange={(event) => setPayloadText(event.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs font-mono surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center gap-1 p-0.5 surface-well rounded-lg text-xs font-mono">
                      <button
                        type="button"
                        onClick={() => setHttpMethod('GET')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          httpMethod === 'GET' ? 'tab-keycap-active' : 'text-ink-muted'
                        }`}
                      >
                        GET
                      </button>
                      <button
                        type="button"
                        onClick={() => setHttpMethod('POST')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          httpMethod === 'POST' ? 'tab-keycap-active' : 'text-ink-muted'
                        }`}
                      >
                        POST
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPayloadText(JSON.stringify(project.sampleRequest, null, 2))}
                      className="text-xs font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                    >
                      {m.resetPayload}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendWebhook}
                    disabled={isSending}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer btn-anodized"
                  >
                    <Send className="w-4 h-4" />
                    {isSending ? m.sending : `${httpMethod} ${locale === 'bn' ? 'পাঠান' : 'Send'}`}
                  </button>
                </div>
              </div>

              {testerError && (
                <div className="p-4 rounded-xl bg-red-950/40 border border-red-400/25 text-sm text-red-200">
                  {testerError}
                </div>
              )}

              {testerResponse && (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-xs text-ink-muted tabular-nums">
                    <span className="font-medium text-ink">
                      HTTP {testerResponse.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatNumber(testerResponse.durationMs, locale)} ms</span>
                  </div>
                  <pre className="p-4 rounded-xl surface-well text-[#dce4f0] text-xs font-mono overflow-x-auto leading-relaxed max-h-60">
                    {testerResponse.body}
                  </pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'readme' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-ink-muted">{project.readmeKey}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('readme', readmeContent)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer btn-graphite"
                  >
                    {copiedKey === 'readme' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#f5b82e]" />
                        {wfCopy.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        {m.copyReadme}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(`${project.id}-README.md`, readmeContent)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer btn-anodized"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {m.downloadMd}
                  </button>
                </div>
              </div>
              <pre className="p-5 rounded-xl surface-well text-xs sm:text-[13px] font-mono text-[#dce4f0] whitespace-pre-wrap leading-relaxed">
                {readmeContent}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
