import { useState } from 'react';
import { ArrowUpRight, Github, Layers, MessageSquare, Play } from 'lucide-react';
import type { ProjectEntry } from '../config/projects';
import { STATUS_LABELS, UI_COPY, type Locale } from '../data/copy';

interface ProjectCardProps {
  project: ProjectEntry;
  locale: Locale;
  onSelect: (project: ProjectEntry) => void;
  onAskInChat?: (prompt: string) => void;
  onTryInHub?: (hubType: 'weather' | 'history' | 'image') => void;
}

export function ProjectCard({
  project,
  locale,
  onSelect,
  onAskInChat,
  onTryInHub,
}: ProjectCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const copy = UI_COPY[locale].projects;

  const displayTitle =
    locale === 'bn' ? project.bengaliTitle || project.title : project.title;
  const displayDesc =
    locale === 'bn' ? project.bengaliDescription || project.description : project.description;
  const displayCategory =
    locale === 'bn' ? project.categoryBn || project.category : project.category;
  const statusText = STATUS_LABELS[locale][project.status];
  const hasImage = Boolean(project.imageUrl) && !imageFailed;
  const quickPrompt = locale === 'bn' ? project.quickPromptBn : project.quickPromptEn;

  return (
    <article className="group flex flex-col h-full rounded-2xl overflow-hidden surface-obsidian surface-obsidian-hover">
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      >
        <div className="p-2.5 pb-0">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-well border border-hairline">
            {hasImage ? (
              <>
                <img
                  src={project.imageUrl}
                  alt={project.imageAlt || displayTitle}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-white/[0.08]"
                />
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-surface-well">
                <Layers className="w-8 h-8 text-ink-muted mb-3 stroke-[1.4]" aria-hidden="true" />
                <span className="font-display text-lg font-semibold text-ink">
                  {displayTitle}
                </span>
                <span className="mt-1 font-mono text-xs text-ink-muted break-all">
                  {project.path}
                </span>
              </div>
            )}
          </div>
        </div>
      </button>

      <div className="flex flex-col flex-1 p-6 pt-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
          <span>{displayCategory}</span>
          <span aria-hidden="true">·</span>
          <span className={project.status === 'completed' ? 'text-ink font-medium' : ''}>
            {statusText}
          </span>
          {project.isLocalPreview && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-accent-themed font-medium">{copy.previewNote}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(project)}
          className="mt-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-display text-xl font-semibold tracking-tight text-ink group-hover:text-accent-themed transition-colors">
            {displayTitle}
          </h3>
        </button>

        <p className="mt-2 text-[15px] leading-relaxed text-ink-secondary line-clamp-3">
          {displayDesc}
        </p>

        <div className="mt-auto pt-5 flex items-center justify-between gap-2 border-t border-hairline">
          <div className="flex items-center gap-3 min-w-0">
            {project.hubType && onTryInHub ? (
              <button
                type="button"
                onClick={() => onTryInHub(project.hubType!)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-accent-themed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-accent-themed" />
                {locale === 'bn' ? 'লাইভ চালান' : 'Try Live'}
              </button>
            ) : quickPrompt && onAskInChat ? (
              <button
                type="button"
                onClick={() => onAskInChat(quickPrompt)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-accent-themed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                {locale === 'bn' ? 'চ্যাট' : 'Chat'}
              </button>
            ) : null}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="GitHub"
                aria-label={`${displayTitle} GitHub`}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0"
              >
                <Github className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-1 text-sm font-medium text-accent-themed whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.inspectCta}
            <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
