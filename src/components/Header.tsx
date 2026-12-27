import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_META } from '../config/projects';
import { UI_COPY, type Locale } from '../data/copy';

interface HeaderProps {
  locale: Locale;
  onAddProject: () => void;
}

export function Header({ locale, onAddProject }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = UI_COPY[locale].nav;

  const navLinks = [
    { href: '#projects', label: copy.projects },
    { href: '#services', label: locale === 'bn' ? 'সেবাসমূহ' : 'Services' },
    { href: '#workflows', label: copy.workflows },
    { href: '#docs', label: copy.docs },
  ];

  return (
    <header className="sticky top-0 z-40 site-header-glass">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand lockup with Masterdar AI cleanly underneath মাস্টারদার AI */}
        <a
          href="#top"
          className="flex flex-col justify-center leading-none whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-sm"
        >
          <span className="font-display text-[19px] font-bold tracking-tight text-ink">
            {SITE_META.brandBn}
          </span>
          <span className="mt-0.5 text-[11px] font-medium tracking-[0.08em] text-ink-muted">
            {SITE_META.brandEn}
          </span>
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[15px] font-medium text-ink-secondary"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-ink hover:border-white/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 anodized primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onAddProject}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer btn-anodized focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            {copy.addProject}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-ink btn-graphite cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#0e1117]/95 backdrop-blur-xl px-5 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-[15px] font-medium text-ink-secondary hover:text-ink transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onAddProject();
              }}
              className="mt-3 w-full py-2.5 px-4 text-sm font-medium rounded-lg cursor-pointer btn-anodized"
            >
              {copy.addProject}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
