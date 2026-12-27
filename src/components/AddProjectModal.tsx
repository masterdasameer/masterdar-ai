import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  FileJson,
  Github,
  Link2,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { N8nConfig, ProjectEntry, ProjectStatus } from '../config/projects';
import { STATUS_LABELS, UI_COPY, type Locale } from '../data/copy';
import { triggerFileDownload } from '../data/repoFiles';
import {
  buildFullPortfolioConfig,
  buildPublicConfigJs,
  fetchGitHubRepoMeta,
  parseGitHubUrl,
  sanitizeN8nWorkflowJson,
  slugifyId,
} from '../lib/projectUtils';

interface AddProjectModalProps {
  isOpen: boolean;
  locale: Locale;
  allProjects: ProjectEntry[];
  n8nConfig: N8nConfig;
  profileOverrides: Record<string, string>;
  onClose: () => void;
  onAddPreview: (project: ProjectEntry) => void;
}

type ModalMode = 'quick' | 'manual';

export function AddProjectModal({
  isOpen,
  locale,
  allProjects,
  n8nConfig,
  profileOverrides,
  onClose,
  onAddPreview,
}: AddProjectModalProps) {
  const b = UI_COPY[locale].builder;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<ModalMode>('quick');
  const [githubUrl, setGithubUrl] = useState('');
  const [publicWebhookUrl, setPublicWebhookUrl] = useState('');
  const [title, setTitle] = useState('');
  const [bengaliTitle, setBengaliTitle] = useState('');
  const [customId, setCustomId] = useState('');
  const [category, setCategory] = useState('Automation');
  const [status, setStatus] = useState<ProjectStatus>('completed');
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST'>('GET');
  const [description, setDescription] = useState('');
  const [credentials, setCredentials] = useState('');
  const [sanitizedJson, setSanitizedJson] = useState('');
  const [sanitizeNotice, setSanitizeNotice] = useState<string | null>(null);

  const [fetchingGh, setFetchingGh] = useState(false);
  const [ghNotice, setGhNotice] = useState<string | null>(null);

  const [snippetFormat, setSnippetFormat] = useState<'json' | 'js'>('json');
  const [copied, setCopied] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedGh = parseGitHubUrl(githubUrl);
  const derivedId = slugifyId(customId || title || parsedGh?.slug || '') || 'new-module';
  const credsList = credentials
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const handleGitHubUrlChange = (value: string) => {
    setGithubUrl(value);
    setGhNotice(null);
    const parsed = parseGitHubUrl(value);
    if (parsed) {
      if (!customId.trim()) setCustomId(parsed.slug);
      if (!title.trim()) setTitle(parsed.title);
    }
  };

  const handleFetchGitHub = async () => {
    const parsed = parseGitHubUrl(githubUrl);
    if (!parsed) {
      setGhNotice(
        locale === 'bn'
          ? 'প্রথমে একটি বৈধ GitHub লিংক দিন (যেমন: https://github.com/username/repo)।'
          : 'Enter a valid GitHub link first (e.g., https://github.com/username/repo).'
      );
      return;
    }

    setFetchingGh(true);
    setGhNotice(null);
    const meta = await fetchGitHubRepoMeta(parsed.owner, parsed.repo);
    setFetchingGh(false);

    if (!meta) {
      setGhNotice(
        locale === 'bn'
          ? 'GitHub থেকে স্বয়ংক্রিয় তথ্য পাওয়া যায়নি (প্রাইভেট রিপো বা নেটওয়ার্ক সীমা)। নিজে টাইটেল ও বিবরণ লিখতে পারেন।'
          : 'Could not auto-fetch repo info (private repo or network limit). You can fill in title & description directly.'
      );
      return;
    }

    if (!title.trim()) setTitle(parsed.title || meta.name);
    if (!customId.trim()) setCustomId(parsed.slug || slugifyId(meta.name));
    if (!description.trim() && meta.description) setDescription(meta.description);
    if (meta.language && category === 'Automation') setCategory(`${meta.language} · n8n`);
    setGhNotice(
      locale === 'bn'
        ? `GitHub রিপো থেকে তথ্য যুক্ত হয়েছে: ${parsed.owner}/${parsed.repo}`
        : `Fetched metadata from ${parsed.owner}/${parsed.repo}`
    );
  };

  const handleWorkflowFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const result = sanitizeN8nWorkflowJson(raw);
      setSanitizedJson(result.sanitizedJson);
      setHttpMethod(result.httpMethod);
      if (!title.trim()) setTitle(result.name);
      if (!customId.trim()) setCustomId(slugifyId(result.webhookPath || result.name));
      if (result.requiredCredentials.length > 0) {
        setCredentials(result.requiredCredentials.join(', '));
      }
      setSanitizeNotice(
        locale === 'bn'
          ? `নিরাপদভাবে পরিষ্কার করা হয়েছে (${result.nodeCount}টি নোড, ${result.removedSecretsCount}টি credential/ID সরানো হয়েছে)।`
          : `Sanitized cleanly (${result.nodeCount} nodes, ${result.removedSecretsCount} credential/ID fields stripped).`
      );
      setFormError(null);
    } catch {
      setSanitizeNotice(
        locale === 'bn'
          ? 'সঠিক n8n Workflow JSON ফাইল নির্বাচন করুন।'
          : 'Please select a valid n8n workflow JSON export.'
      );
    } finally {
      event.target.value = '';
    }
  };

  const buildCandidateProject = (): ProjectEntry => {
    const resolvedEn = title.trim() || bengaliTitle.trim() || parsedGh?.title || 'New Module';
    const resolvedBn = bengaliTitle.trim() || resolvedEn;
    const resolvedDesc =
      description.trim() ||
      (locale === 'bn'
        ? 'GitHub ও n8n workflow লিংকের মাধ্যমে যুক্ত করা অটোমেশন প্রজেক্ট।'
        : 'Automation project added via GitHub and n8n workflow links.');

    return {
      id: derivedId,
      title: resolvedEn,
      bengaliTitle: resolvedBn,
      description: resolvedDesc,
      bengaliDescription: resolvedDesc,
      category: category.trim() || 'Automation',
      categoryBn: category.trim() || 'অটোমেশন',
      status,
      path: `./projects/${derivedId}/`,
      workflowExportPath: `./workflows/${derivedId}.json`,
      publicWebhookUrl: publicWebhookUrl.trim(),
      githubUrl: githubUrl.trim(),
      httpMethod,
      requiredCredentials: credsList,
      sampleRequest: httpMethod === 'GET' ? { q: 'example' } : { input: 'example' },
      sampleResponse: { reply: 'ok' },
      readmeKey: `projects/${derivedId}/README.md`,
      workflowKey: `workflows/${derivedId}.json`,
      isLocalPreview: true,
    };
  };

  const candidateProject = buildCandidateProject();

  const generatedSnippet =
    snippetFormat === 'json'
      ? JSON.stringify(
          (() => {
            const { isLocalPreview: _omit, ...rest } = candidateProject;
            return rest;
          })(),
          null,
          2
        )
      : JSON.stringify(
          {
            id: candidateProject.id,
            title: candidateProject.title,
            bengaliTitle: candidateProject.bengaliTitle,
            text: candidateProject.bengaliDescription,
            category: candidateProject.category,
            status: candidateProject.status,
            githubUrl: candidateProject.githubUrl,
            publicWebhookUrl: candidateProject.publicWebhookUrl,
            link: candidateProject.path,
            workflowExportPath: candidateProject.workflowExportPath,
          },
          null,
          2
        );

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(generatedSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadUpdatedConfig = (format: 'json' | 'js') => {
    const nextProjects = [...allProjects, candidateProject];
    if (format === 'json') {
      triggerFileDownload(
        'portfolio_config.json',
        buildFullPortfolioConfig(nextProjects, n8nConfig, profileOverrides),
        'application/json;charset=utf-8'
      );
    } else {
      triggerFileDownload(
        'config.js',
        buildPublicConfigJs(nextProjects, n8nConfig, profileOverrides),
        'application/javascript;charset=utf-8'
      );
    }
  };

  const handleDownloadSanitizedWorkflow = () => {
    if (!sanitizedJson) return;
    triggerFileDownload(
      `${derivedId}.json`,
      sanitizedJson,
      'application/json;charset=utf-8'
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!githubUrl.trim() && !publicWebhookUrl.trim() && !title.trim() && !bengaliTitle.trim()) {
      setFormError(
        locale === 'bn'
          ? 'অন্তত GitHub লিংক, n8n লিংক অথবা প্রজেক্টের নাম দিন।'
          : 'Please provide at least a GitHub link, n8n webhook link, or project title.'
      );
      return;
    }
    setFormError(null);

    const newProject: ProjectEntry = {
      ...candidateProject,
      id: `${derivedId}-${Date.now().toString().slice(-4)}`,
    };

    onAddPreview(newProject);
    setGithubUrl('');
    setPublicWebhookUrl('');
    setTitle('');
    setBengaliTitle('');
    setCustomId('');
    setDescription('');
    setCredentials('');
    setSanitizedJson('');
    setSanitizeNotice(null);
    setGhNotice(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-project-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="surface-obsidian rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-hairline flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-themed mb-1">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {locale === 'bn' ? 'GitHub + n8n দ্রুত আপলোড' : 'Quick GitHub + n8n Add'}
            </div>
            <h2
              id="add-project-title"
              className="font-display text-2xl font-bold tracking-tight text-ink"
            >
              {locale === 'bn' ? 'নতুন প্রজেক্ট যুক্ত করুন' : b.heading}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {locale === 'bn'
                ? 'শুধু আপনার GitHub ও n8n লিংক পেস্ট করুন — সাথে সাথেই কার্ড তৈরি হবে এবং GitHub-এর জন্য config ডাউনলোড করতে পারবেন।'
                : 'Just paste your GitHub and n8n links — the card is generated instantly with one-click config export.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={UI_COPY[locale].modal.closeLabel}
            className="w-10 h-10 shrink-0 rounded-lg inline-flex items-center justify-center text-ink-secondary hover:text-ink btn-graphite cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 py-3 border-b border-hairline bg-surface-well/50 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 surface-well rounded-lg">
            <button
              type="button"
              onClick={() => setMode('quick')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'quick' ? 'tab-keycap-active' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {locale === 'bn' ? 'দ্রুত লিংক মোড' : 'Quick Link Mode'}
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'manual' ? 'tab-keycap-active' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {locale === 'bn' ? 'সম্পূর্ণ কন্ট্রোল' : 'Advanced Details'}
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleWorkflowFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg btn-graphite cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-accent-themed" />
            {locale === 'bn' ? 'n8n JSON আপলোড' : 'Import n8n JSON'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Primary Quick Inputs: GitHub URL & n8n Webhook URL */}
          <div className="grid grid-cols-1 gap-4 p-4 rounded-xl surface-well border border-hairline">
            <div>
              <label
                htmlFor="entry-github"
                className="flex items-center gap-1.5 text-xs font-semibold text-ink mb-1.5"
              >
                <Github className="w-3.5 h-3.5 text-accent-themed" aria-hidden="true" />
                {locale === 'bn' ? 'GitHub রিপোজিটরি বা প্রজেক্ট লিংক' : 'GitHub Repository / Folder URL'}
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="entry-github"
                  type="url"
                  value={githubUrl}
                  onChange={(event) => handleGitHubUrlChange(event.target.value)}
                  placeholder="https://github.com/masterdasameer/your-project"
                  className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-black/25 border border-hairline rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={handleFetchGitHub}
                  disabled={fetchingGh || !githubUrl.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg btn-graphite disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {fetchingGh ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-accent-themed" />
                  )}
                  {locale === 'bn' ? 'তথ্য আনুন' : 'Auto-fill'}
                </button>
              </div>
              {ghNotice && <p className="mt-1.5 text-xs text-accent-themed">{ghNotice}</p>}
            </div>

            <div>
              <label
                htmlFor="entry-webhook"
                className="flex items-center justify-between gap-2 text-xs font-semibold text-ink mb-1.5"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-accent-themed" aria-hidden="true" />
                  {locale === 'bn' ? 'n8n Public Webhook লিংক' : 'n8n Public Webhook URL'}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
                  <button
                    type="button"
                    onClick={() => setHttpMethod('GET')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      httpMethod === 'GET' ? 'bg-accent/20 text-accent-themed' : 'hover:text-ink'
                    }`}
                  >
                    GET
                  </button>
                  <button
                    type="button"
                    onClick={() => setHttpMethod('POST')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      httpMethod === 'POST' ? 'bg-accent/20 text-accent-themed' : 'hover:text-ink'
                    }`}
                  >
                    POST
                  </button>
                </span>
              </label>
              <input
                id="entry-webhook"
                type="url"
                value={publicWebhookUrl}
                onChange={(event) => setPublicWebhookUrl(event.target.value)}
                placeholder="https://chinno-pothik.app.n8n.cloud/webhook/your-path"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-black/25 border border-hairline rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            {sanitizeNotice && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-accent-themed shrink-0" />
                  {sanitizeNotice}
                </span>
                {sanitizedJson && (
                  <button
                    type="button"
                    onClick={handleDownloadSanitizedWorkflow}
                    className="inline-flex items-center gap-1 text-accent-themed font-medium hover:underline cursor-pointer"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    {locale === 'bn' ? 'Sanitized JSON ডাউনলোড' : 'Download Sanitized JSON'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Titles & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="entry-title"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                {b.titleEn}
              </label>
              <input
                id="entry-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="PDF Summarizer"
                className="w-full px-3.5 py-2.5 text-sm surface-well rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label
                htmlFor="entry-bn-title"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                {b.titleBn}
              </label>
              <input
                id="entry-bn-title"
                type="text"
                value={bengaliTitle}
                onChange={(event) => setBengaliTitle(event.target.value)}
                placeholder="পিডিএফ সারাংশ"
                className="w-full px-3.5 py-2.5 text-sm surface-well rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="entry-desc"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              {b.description}
            </label>
            <textarea
              id="entry-desc"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={
                locale === 'bn'
                  ? 'n8n webhook দিয়ে ডকুমেন্ট বিশ্লেষণ করে মূল সারাংশ তুলে ধরার মডিউল।'
                  : 'Summarize documents through an n8n webhook and return key takeaways.'
              }
              className="w-full px-3.5 py-2.5 text-sm surface-well rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          {mode === 'manual' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="entry-id"
                  className="block text-xs font-medium text-ink-secondary mb-1.5"
                >
                  {b.folderId}
                </label>
                <input
                  id="entry-id"
                  type="text"
                  value={customId}
                  onChange={(event) => setCustomId(event.target.value)}
                  placeholder={derivedId}
                  className="w-full px-3.5 py-2.5 text-sm font-mono surface-well rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="entry-category"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    {b.category}
                  </label>
                  <input
                    id="entry-category"
                    type="text"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="w-full px-3 py-2.5 text-sm surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="entry-status"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    {b.status}
                  </label>
                  <select
                    id="entry-status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                    className="w-full px-3 py-2.5 text-sm surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="completed" className="bg-[#12151b]">
                      {STATUS_LABELS[locale].completed}
                    </option>
                    <option value="in-progress" className="bg-[#12151b]">
                      {STATUS_LABELS[locale]['in-progress']}
                    </option>
                    <option value="planned" className="bg-[#12151b]">
                      {STATUS_LABELS[locale].planned}
                    </option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="entry-creds"
                  className="block text-xs font-medium text-ink-secondary mb-1.5"
                >
                  {b.credentials}
                </label>
                <input
                  id="entry-creds"
                  type="text"
                  value={credentials}
                  onChange={(event) => setCredentials(event.target.value)}
                  placeholder="OpenAI API, Google Drive OAuth (names only)"
                  className="w-full px-3.5 py-2.5 text-sm surface-well rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>
          )}

          {formError && <p className="text-xs font-medium text-red-300">{formError}</p>}

          {/* Export / Copy Ready Config Section */}
          <div className="pt-4 border-t border-hairline space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 surface-well rounded-lg">
                <button
                  type="button"
                  onClick={() => setSnippetFormat('json')}
                  className={`px-3 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                    snippetFormat === 'json'
                      ? 'tab-keycap-active'
                      : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  portfolio_config.json
                </button>
                <button
                  type="button"
                  onClick={() => setSnippetFormat('js')}
                  className={`px-3 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                    snippetFormat === 'js'
                      ? 'tab-keycap-active'
                      : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  public/config.js
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer btn-graphite"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent-themed" />
                      {UI_COPY[locale].workflows.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {b.copySnippet}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadUpdatedConfig(snippetFormat)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer btn-graphite"
                >
                  <Download className="w-3.5 h-3.5 text-accent-themed" />
                  {snippetFormat === 'json' ? 'portfolio_config.json' : 'config.js'}
                </button>
              </div>
            </div>
            <pre className="p-4 rounded-xl code-screen text-xs font-mono overflow-x-auto leading-relaxed max-h-40">
              {generatedSnippet}
            </pre>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
            >
              {b.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg cursor-pointer btn-anodized"
            >
              <Plus className="w-4 h-4" />
              {locale === 'bn' ? 'পোর্টফোলিওতে যুক্ত করুন' : 'Add to Portfolio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
