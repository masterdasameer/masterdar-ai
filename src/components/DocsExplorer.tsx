import { useState } from 'react';
import { Check, Copy, Download, FileCode, FileText, Terminal } from 'lucide-react';
import { UI_COPY, type Locale } from '../data/copy';
import { REPO_FILES, getRepoFile, triggerFileDownload } from '../data/repoFiles';

interface DocsExplorerProps {
  locale: Locale;
}

const PYTHON_COMMANDS = [
  'python3 manage_portfolio.py n8n       # Change n8n server URL & path',
  'python3 manage_portfolio.py profile   # Update name, designation & hook',
  'python3 manage_portfolio.py add       # Add a new project + README + JSON',
  'python3 manage_portfolio.py list      # View all portfolio modules',
  'python3 manage_portfolio.py sync      # Sync public/config.js',
  'python3 manage_portfolio.py check     # Scan for accidental secrets',
].join('\n');

export function DocsExplorer({ locale }: DocsExplorerProps) {
  const copy = UI_COPY[locale].docs;
  const pyCopy = UI_COPY[locale].pythonBox;
  const [selectedPath, setSelectedPath] = useState(REPO_FILES[0].path); // portfolio_config.json
  const [copied, setCopied] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const selectedFile = REPO_FILES.find((file) => file.path === selectedPath) || REPO_FILES[0];
  const pyFile = getRepoFile('manage_portfolio.py');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyCommands = async () => {
    try {
      await navigator.clipboard.writeText(PYTHON_COMMANDS);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <section id="docs" className="py-20 sm:py-24 border-t border-white/[0.07]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            {copy.heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            {copy.subheading}
          </p>
        </div>

        {/* Python Customization Quick Card */}
        <div className="surface-obsidian rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-accent-themed">
              <Terminal className="w-4 h-4" aria-hidden="true" />
              <span>manage_portfolio.py · Python 3</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-ink">
              {pyCopy.heading}
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {pyCopy.subheading}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              {pyFile && (
                <button
                  type="button"
                  onClick={() => triggerFileDownload('manage_portfolio.py', pyFile.content)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer btn-anodized"
                >
                  <Download className="w-3.5 h-3.5" />
                  {pyCopy.downloadPy}
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyCommands}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer btn-graphite"
              >
                {copiedCmd ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-accent-themed" />
                    {UI_COPY[locale].workflows.copied}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    {locale === 'bn' ? 'কমান্ড কপি' : 'Copy commands'}
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <pre className="p-4 sm:p-5 rounded-xl code-screen text-xs font-mono overflow-x-auto leading-loose">
              {PYTHON_COMMANDS}
            </pre>
          </div>
        </div>

        {/* Interactive File Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 surface-obsidian rounded-2xl overflow-hidden">
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-black/25">
            <div className="px-5 py-3.5 border-b border-white/[0.08] font-mono text-xs text-ink-muted">
              masterdar-ai/
            </div>
            <ul className="divide-y divide-white/[0.06]">
              {REPO_FILES.map((file) => {
                const active = file.path === selectedFile.path;
                const Icon = file.language === 'markdown' ? FileText : FileCode;
                return (
                  <li key={file.path}>
                    <button
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`w-full px-5 py-3.5 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/[0.06] text-accent-themed shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                          : 'text-ink-secondary hover:bg-white/[0.03] hover:text-ink'
                      }`}
                    >
                      <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-medium truncate">
                          {file.path}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-muted line-clamp-1">
                          {locale === 'bn' ? file.bengaliDescription : file.description}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="lg:col-span-8 flex flex-col min-w-0">
            <div className="px-5 py-3.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-xs font-medium text-ink truncate">
                  {selectedFile.path}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {locale === 'bn' ? selectedFile.bengaliDescription : selectedFile.description}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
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
                      {copy.copyFile}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => triggerFileDownload(selectedFile.fileName, selectedFile.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer btn-anodized"
                >
                  <Download className="w-3.5 h-3.5" />
                  {copy.downloadFile}
                </button>
              </div>
            </div>

            <div className="p-3 flex-1">
              <pre className="p-5 rounded-xl code-screen text-xs sm:text-[13px] font-mono whitespace-pre-wrap overflow-x-auto leading-relaxed max-h-[460px] h-full">
                {selectedFile.content}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
