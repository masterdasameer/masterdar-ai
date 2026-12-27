import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { ArrowRight, Mail, MessageSquare, Plus, Search, SlidersHorizontal } from 'lucide-react';
import {
  N8N_CONFIG,
  PROFILE_META,
  ROADMAP_PHASES,
  STARTER_PROJECTS,
  buildHubUrl,
  type N8nConfig,
  type ProjectEntry,
  type ProjectStatus,
} from './config/projects';
import { STATUS_LABELS, UI_COPY, formatNumber, type Locale } from './data/copy';
import { Header } from './components/Header';
import { MasterdarHub, type HubType } from './components/MasterdarHub';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { AddProjectModal } from './components/AddProjectModal';
import { WorkflowSection } from './components/WorkflowSection';
import { DocsExplorer } from './components/DocsExplorer';
import { ChatWindow } from './components/ChatWindow';
import { ServicesAndContact } from './components/ServicesAndContact';
import {
  CustomizerDrawer,
  type CustomProfileOverrides,
  type ThemeId,
} from './components/CustomizerDrawer';

const PREVIEW_STORAGE_KEY = 'masterdar_preview_projects';
const LOCALE_STORAGE_KEY = 'masterdar_locale';
const THEME_STORAGE_KEY = 'masterdar_theme';
const MOTION_STORAGE_KEY = 'masterdar_motion';
const PROFILE_STORAGE_KEY = 'masterdar_custom_profile';
const N8N_STORAGE_KEY = 'masterdar_n8n_config';

const DEFAULT_PROFILE: CustomProfileOverrides = {
  nameBn: PROFILE_META.nameBn,
  nameEn: PROFILE_META.nameEn,
  headlineBn: PROFILE_META.headlineBn,
  headlineEn: PROFILE_META.headlineEn,
  hookBn: PROFILE_META.hookBn,
  hookEn: PROFILE_META.hookEn,
  email: PROFILE_META.email,
};

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
      if (
        saved === 'navy-gold' ||
        saved === 'emerald-amber' ||
        saved === 'obsidian-cobalt' ||
        saved === 'ivory-light'
      ) {
        return saved;
      }
      return 'navy-gold';
    } catch {
      return 'navy-gold';
    }
  });

  const [smoothMotion, setSmoothMotion] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MOTION_STORAGE_KEY) !== 'calm';
    } catch {
      return true;
    }
  });

  const [profile, setProfile] = useState<CustomProfileOverrides>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      return raw ? { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<CustomProfileOverrides>) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [n8nConfig, setN8nConfig] = useState<N8nConfig>(() => {
    try {
      const raw = localStorage.getItem(N8N_STORAGE_KEY);
      if (!raw) return N8N_CONFIG;
      const parsed = JSON.parse(raw) as Partial<N8nConfig>;
      return {
        baseUrl: typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim() ? parsed.baseUrl : N8N_CONFIG.baseUrl,
        webhookPath: typeof parsed.webhookPath === 'string' ? parsed.webhookPath : N8N_CONFIG.webhookPath,
        timeoutMs: typeof parsed.timeoutMs === 'number' ? parsed.timeoutMs : N8N_CONFIG.timeoutMs,
      };
    } catch {
      return N8N_CONFIG;
    }
  });

  const [activeHubType, setActiveHubType] = useState<HubType>('weather');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectEntry | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const [previewProjects, setPreviewProjects] = useState<ProjectEntry[]>(() => {
    try {
      const raw = localStorage.getItem(PREVIEW_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ProjectEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore storage failure
    }
  }, [locale]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', smoothMotion ? 'smooth' : 'calm');
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, smoothMotion ? 'smooth' : 'calm');
    } catch {
      // ignore storage failure
    }
  }, [smoothMotion]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage failure
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(N8N_STORAGE_KEY, JSON.stringify(n8nConfig));
    } catch {
      // ignore storage failure
    }
  }, [n8nConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(previewProjects));
    } catch {
      // ignore storage failure
    }
  }, [previewProjects]);

  const allProjects = useMemo(
    () => [...STARTER_PROJECTS, ...previewProjects],
    [previewProjects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((project) => {
      if (statusFilter !== 'all' && project.status !== statusFilter) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.bengaliTitle.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.bengaliDescription.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.path.toLowerCase().includes(q)
      );
    });
  }, [allProjects, statusFilter, searchQuery]);

  const copy = UI_COPY[locale];

  const handleAddPreview = (project: ProjectEntry) => {
    setPreviewProjects((prev) => [...prev, project]);
  };

  const handleDeletePreview = (id: string) => {
    setPreviewProjects((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAskInChat = (prompt: string) => {
    setPendingPrompt(prompt);
    setIsChatOpen(true);
  };

  const handleTryInHub = (hubType: HubType) => {
    setActiveHubType(hubType);
    const el = document.getElementById('hub');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetCustomizer = () => {
    setTheme('navy-gold');
    setSmoothMotion(true);
    setProfile(DEFAULT_PROFILE);
    setN8nConfig(N8N_CONFIG);
  };

  const isCustomEndpoint =
    buildHubUrl(n8nConfig.baseUrl, n8nConfig.webhookPath) !==
    buildHubUrl(N8N_CONFIG.baseUrl, N8N_CONFIG.webhookPath);

  const handlePortraitMove = (event: MouseEvent<HTMLElement>) => {
    if (!smoothMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  };

  const handlePortraitLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const heroStats = [
    { value: formatNumber(allProjects.length, locale), label: copy.hero.stats[0].label },
    { value: formatNumber(2, locale), label: copy.hero.stats[1].label },
    { value: formatNumber(0, locale), label: copy.hero.stats[2].label },
    { value: formatNumber(ROADMAP_PHASES.length, locale), label: copy.hero.stats[3].label },
  ];

  const filterTabs: { id: 'all' | ProjectStatus; label: string }[] = [
    { id: 'all', label: copy.projects.allFilter },
    { id: 'planned', label: STATUS_LABELS[locale].planned },
    { id: 'in-progress', label: STATUS_LABELS[locale]['in-progress'] },
    { id: 'completed', label: STATUS_LABELS[locale].completed },
  ];

  const focusAreas = locale === 'bn' ? PROFILE_META.focusAreasBn : PROFILE_META.focusAreasEn;
  const flowNodes =
    locale === 'bn'
      ? ['আপনি', 'Webhook', 'n8n', 'উত্তর']
      : ['You', 'Webhook', 'n8n', 'Answer'];

  return (
    <div id="top" className="min-h-screen flex flex-col text-ink relative">
      {/* Subtle GPU-composited Antigravity background orbs */}
      <div className="orb-field" aria-hidden="true">
        <div className="orb-a" />
        <div className="orb-b" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header locale={locale} onAddProject={() => setIsAddOpen(true)} />

        <main className="flex-1">
          {/* Hero Section with Front-Page Language Toggle, Theme Customizer & Interactive Tilt Portrait */}
          <section className="pt-8 pb-14 sm:pt-12 sm:pb-16 lg:pt-14">
            <div className="max-w-6xl mx-auto px-5 sm:px-8">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-ink-muted">
                  <span className="text-accent-themed font-medium">{PROFILE_META.motto}</span>
                  <span className="mx-2 opacity-35" aria-hidden="true">·</span>
                  <span>{PROFILE_META.signatureProject}</span>
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsCustomizerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer btn-graphite whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-accent-themed" />
                    {locale === 'bn' ? 'কাস্টমাইজ' : 'Customize'}
                  </button>

                  <div
                    className="inline-flex items-center gap-1 p-1 surface-well rounded-lg"
                    role="group"
                    aria-label={copy.hero.langLabel}
                  >
                    <button
                      type="button"
                      onClick={() => setLocale('bn')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        locale === 'bn'
                          ? 'tab-keycap-active'
                          : 'text-ink-muted hover:text-ink-secondary'
                      }`}
                    >
                      বাংলা
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocale('en')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        locale === 'en'
                          ? 'tab-keycap-active'
                          : 'text-ink-muted hover:text-ink-secondary'
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-7 flex flex-col justify-center">
                  <p className="text-sm font-medium text-accent-themed">
                    {locale === 'bn' ? PROFILE_META.kickerBn : PROFILE_META.kickerEn}
                  </p>

                  <h1
                    className="mt-3 font-display font-bold tracking-tight text-ink leading-[1.12]"
                    style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.45rem)' }}
                  >
                    {locale === 'bn' ? profile.headlineBn : profile.headlineEn}
                  </h1>

                  <div
                    aria-hidden="true"
                    className="mt-5 h-[3px] w-24 rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, var(--theme-accent) 0%, transparent 100%)',
                    }}
                  />

                  <p className="mt-5 text-base sm:text-[17px] leading-[1.72] text-ink-secondary max-w-2xl">
                    {locale === 'bn' ? profile.hookBn : profile.hookEn}
                  </p>

                  <p className="mt-5 text-sm font-medium text-ink">
                    {locale === 'bn' ? PROFILE_META.designationBn : PROFILE_META.designationEn}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <a
                      href="#projects"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm rounded-lg whitespace-nowrap shrink-0 btn-anodized"
                    >
                      {copy.hero.primaryCta}
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsChatOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer btn-graphite"
                    >
                      <MessageSquare className="w-4 h-4 text-accent-themed" />
                      {locale === 'bn' ? 'চ্যাট শুরু করুন' : 'Start Chat'}
                    </button>
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-ink-secondary hover:text-accent-themed transition-colors whitespace-nowrap shrink-0"
                    >
                      <Mail className="w-4 h-4" />
                      {copy.hero.secondaryCta}
                    </a>
                  </div>

                  <div className="mt-8 pt-6 border-t border-hairline">
                    <div className="text-xs text-ink-muted mb-1.5">
                      {copy.hero.focusHeading}
                    </div>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {focusAreas.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Antigravity Floating Interactive Portrait Pedestal */}
                <div className="lg:col-span-5" style={{ perspective: '1000px' }}>
                  <figure
                    onMouseMove={handlePortraitMove}
                    onMouseLeave={handlePortraitLeave}
                    style={{
                      transform: smoothMotion
                        ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                        : undefined,
                      transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className={`w-full max-w-[440px] mx-auto lg:ml-auto rounded-2xl p-2.5 media-frame-portrait ${
                      smoothMotion ? 'float-pedestal' : ''
                    }`}
                  >
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-surface-well">
                      {!heroImgFailed ? (
                        <img
                          src={PROFILE_META.photoPath}
                          alt={locale === 'bn' ? PROFILE_META.photoAltBn : PROFILE_META.photoAltEn}
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgFailed(true)}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-surface-well">
                          <span className="font-display text-2xl font-bold text-ink">
                            {locale === 'bn' ? profile.nameBn : profile.nameEn}
                          </span>
                          <span className="mt-2 text-sm text-accent-themed">
                            {profile.email}
                          </span>
                        </div>
                      )}
                    </div>
                    <figcaption className="px-3 pt-3.5 pb-2 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-display text-base font-bold text-ink leading-tight truncate">
                          {locale === 'bn' ? profile.nameBn : profile.nameEn}
                        </div>
                        <div className="text-xs text-ink-muted truncate">{profile.email}</div>
                      </div>
                      <span className="text-xs font-medium text-accent-themed whitespace-nowrap shrink-0">
                        {PROFILE_META.motto}
                      </span>
                    </figcaption>
                  </figure>
                </div>
              </div>

              {/* Clean 4-Node Visual Flow Strip linking to Live Hub */}
              <a
                href="#hub"
                aria-label={locale === 'bn' ? 'প্রশ্ন থেকে উত্তরের পথ — লাইভ হাব খুলুন' : 'Request to Answer Flow — open live hub'}
                className="mt-12 surface-obsidian surface-obsidian-hover rounded-2xl px-6 py-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm transition-colors"
              >
                {flowNodes.map((node, idx) => (
                  <div key={node} className="inline-flex items-center gap-4">
                    <span className="font-display font-semibold text-ink">{node}</span>
                    {idx < flowNodes.length - 1 && (
                      <ArrowRight
                        className="w-4 h-4 text-accent-themed opacity-80"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}
              </a>

              {/* Full-Width 4-Column Summary Row */}
              <div className="mt-12 pt-8 pb-2 border-t border-hairline grid grid-cols-2 lg:grid-cols-4 gap-8">
                {heroStats.map((stat) => (
                  <div key={stat.label}>
                    <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-sm text-ink-muted">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Live Masterdar Hub Workbench (Weather · History · Image Search) */}
          <MasterdarHub
            locale={locale}
            n8nConfig={n8nConfig}
            isCustomEndpoint={isCustomEndpoint}
            activeType={activeHubType}
            onTypeChange={setActiveHubType}
            onOpenCustomizer={() => setIsCustomizerOpen(true)}
          />

          {/* Project Directory Section */}
          <section id="projects" className="py-20 sm:py-24 border-t border-hairline">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                    {copy.projects.heading}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                    {copy.projects.subheading}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative">
                    <Search
                      className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder={copy.projects.searchPlaceholder}
                      aria-label={copy.projects.searchPlaceholder}
                      className="w-full sm:w-48 pl-9 pr-3 py-2 text-sm surface-well rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>

                  <div
                    className="inline-flex items-center gap-1 p-1 surface-well rounded-lg overflow-x-auto"
                    role="tablist"
                    aria-label="Filter projects by status"
                  >
                    {filterTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === tab.id}
                        onClick={() => setStatusFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          statusFilter === tab.id
                            ? 'tab-keycap-active'
                            : 'text-ink-muted hover:text-ink-secondary'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      locale={locale}
                      onSelect={setSelectedProject}
                      onAskInChat={handleAskInChat}
                      onTryInHub={handleTryInHub}
                    />
                  ))}

                  <button
                    type="button"
                    onClick={() => setIsAddOpen(true)}
                    className="group flex flex-col items-center justify-center text-center p-8 min-h-[340px] rounded-2xl border border-dashed border-hairline hover:border-accent-themed bg-transparent hover:bg-surface/40 transition-colors cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full surface-well flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Plus className="w-5 h-5 text-ink-secondary group-hover:text-accent-themed transition-colors" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                      {copy.projects.nextCardTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary max-w-xs">
                      {copy.projects.nextCardBody}
                    </p>
                    <span className="mt-5 text-sm font-medium text-accent-themed">
                      {copy.projects.nextCardCta}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="py-16 text-center surface-obsidian rounded-2xl">
                  <p className="text-sm text-ink-secondary">{copy.projects.emptyState}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSearchQuery('');
                    }}
                    className="mt-3 text-sm font-medium text-accent-themed hover:underline cursor-pointer"
                  >
                    {copy.projects.resetFilters}
                  </button>
                </div>
              )}
            </div>
          </section>

          <ServicesAndContact
            locale={locale}
            email={profile.email}
            onOpenChat={() => setIsChatOpen(true)}
          />

          <WorkflowSection locale={locale} />

          {/* Implementation Roadmap Section */}
          <section id="roadmap" className="py-20 sm:py-24 border-t border-hairline">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                  {copy.roadmap.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                  {copy.roadmap.subheading}
                </p>
              </div>

              <div className="surface-obsidian rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-hairline bg-surface-well/50 text-xs font-medium text-ink-muted">
                        <th className="py-4 pl-6 pr-4 whitespace-nowrap">{copy.roadmap.colPhase}</th>
                        <th className="py-4 px-4">{copy.roadmap.colDeliverable}</th>
                        <th className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                          {copy.roadmap.colStatus}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {ROADMAP_PHASES.map((row) => (
                        <tr key={row.phase} className="align-top hover:bg-surface-elevated/40 transition-colors">
                          <td className="py-5 pl-6 pr-4 whitespace-nowrap">
                            <div className="font-mono text-xs text-ink-muted tabular-nums">
                              {row.phase}
                            </div>
                            <div className="mt-1 font-display text-[15px] font-semibold text-ink">
                              {locale === 'bn' ? row.bengaliTitle : row.title}
                            </div>
                          </td>
                          <td className="py-5 px-4 text-sm leading-relaxed text-ink-secondary max-w-xl">
                            {locale === 'bn' ? row.bengaliDeliverable : row.deliverable}
                          </td>
                          <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap text-xs font-medium">
                            <span
                              className={
                                row.status === 'completed'
                                  ? 'text-ink'
                                  : row.status === 'in-progress'
                                    ? 'text-accent-themed'
                                    : 'text-ink-muted'
                              }
                            >
                              {STATUS_LABELS[locale][row.status]}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          <DocsExplorer locale={locale} />
        </main>

        <footer className="border-t border-hairline bg-surface/60 backdrop-blur-md py-10 pb-24 sm:pb-10">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink">
                {copy.footer.note} · {profile.nameBn}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {profile.email} · {copy.footer.disclaimer}
              </p>
            </div>
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-6 text-sm text-ink-secondary"
            >
              <a href="#projects" className="hover:text-accent-themed transition-colors">
                {copy.nav.projects}
              </a>
              <a href="#services" className="hover:text-accent-themed transition-colors">
                {locale === 'bn' ? 'সেবাসমূহ' : 'Services'}
              </a>
              <a href="#workflows" className="hover:text-accent-themed transition-colors">
                {copy.nav.workflows}
              </a>
              <a href="#docs" className="hover:text-accent-themed transition-colors">
                {copy.nav.docs}
              </a>
            </nav>
          </div>
        </footer>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        locale={locale}
        onClose={() => setSelectedProject(null)}
        onDeletePreview={handleDeletePreview}
      />

      <AddProjectModal
        isOpen={isAddOpen}
        locale={locale}
        allProjects={allProjects}
        n8nConfig={n8nConfig}
        profileOverrides={{ ...profile }}
        onClose={() => setIsAddOpen(false)}
        onAddPreview={handleAddPreview}
      />

      <CustomizerDrawer
        isOpen={isCustomizerOpen}
        locale={locale}
        theme={theme}
        smoothMotion={smoothMotion}
        profile={profile}
        n8nConfig={n8nConfig}
        onClose={() => setIsCustomizerOpen(false)}
        onThemeChange={setTheme}
        onMotionChange={setSmoothMotion}
        onProfileChange={setProfile}
        onN8nChange={setN8nConfig}
        onResetAll={handleResetCustomizer}
      />

      <ChatWindow
        locale={locale}
        isOpen={isChatOpen}
        pendingPrompt={pendingPrompt}
        onConsumePrompt={() => setPendingPrompt(null)}
        onToggle={setIsChatOpen}
        profile={profile}
        n8nConfig={n8nConfig}
        isCustomEndpoint={isCustomEndpoint}
        allProjects={allProjects}
      />
    </div>
  );
}
