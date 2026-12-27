import { useEffect } from 'react';
import { Download, Link2, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { buildHubUrl, type N8nConfig } from '../config/projects';
import type { Locale } from '../data/copy';
import { triggerFileDownload } from '../data/repoFiles';
import rawPortfolioConfig from '../../portfolio_config.json';

export type ThemeId = 'navy-gold' | 'emerald-amber' | 'obsidian-cobalt' | 'ivory-light';

export interface CustomProfileOverrides {
  nameBn: string;
  nameEn: string;
  headlineBn: string;
  headlineEn: string;
  hookBn: string;
  hookEn: string;
  email: string;
}

interface CustomizerDrawerProps {
  isOpen: boolean;
  locale: Locale;
  theme: ThemeId;
  smoothMotion: boolean;
  profile: CustomProfileOverrides;
  n8nConfig: N8nConfig;
  onClose: () => void;
  onThemeChange: (theme: ThemeId) => void;
  onMotionChange: (enabled: boolean) => void;
  onProfileChange: (next: CustomProfileOverrides) => void;
  onN8nChange: (next: N8nConfig) => void;
  onResetAll: () => void;
}

const THEMES: {
  id: ThemeId;
  labelBn: string;
  labelEn: string;
  swatches: [string, string];
}[] = [
  { id: 'navy-gold', labelBn: 'নেভি ও গোল্ড', labelEn: 'Navy & Gold', swatches: ['#0f1d3a', '#f5b82e'] },
  { id: 'emerald-amber', labelBn: 'এমেরাল্ড ও অ্যাম্বার', labelEn: 'Emerald & Amber', swatches: ['#0c2621', '#f4b942'] },
  { id: 'obsidian-cobalt', labelBn: 'অবসিডিয়ান কোবাল্ট', labelEn: 'Obsidian Cobalt', swatches: ['#131720', '#60a5fa'] },
  { id: 'ivory-light', labelBn: 'লাইট আইভরি', labelEn: 'Ivory Light', swatches: ['#f4f6fb', '#1d4ed8'] },
];

export function CustomizerDrawer({
  isOpen,
  locale,
  theme,
  smoothMotion,
  profile,
  n8nConfig,
  onClose,
  onThemeChange,
  onMotionChange,
  onProfileChange,
  onN8nChange,
  onResetAll,
}: CustomizerDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const combinedHubUrl = buildHubUrl(n8nConfig.baseUrl, n8nConfig.webhookPath);

  const handleDownloadConfig = () => {
    const updatedConfig = {
      ...rawPortfolioConfig,
      n8n: {
        ...rawPortfolioConfig.n8n,
        baseUrl: n8nConfig.baseUrl.trim(),
        webhookPath: n8nConfig.webhookPath.trim(),
        timeoutMs: n8nConfig.timeoutMs,
      },
      profile: {
        ...rawPortfolioConfig.profile,
        ...profile,
      },
    };
    triggerFileDownload(
      'portfolio_config.json',
      JSON.stringify(updatedConfig, null, 2) + '\n',
      'application/json;charset=utf-8'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'bn' ? 'লাইভ কাস্টমাইজার' : 'Live Customizer'}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-md h-full surface-obsidian border-l border-hairline flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-hairline flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-accent-themed" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink">
              {locale === 'bn' ? 'লাইভ কাস্টমাইজার' : 'Live Customizer'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'bn' ? 'বন্ধ করুন' : 'Close'}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center btn-graphite cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-7">
          {/* Theme Preset Picker */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-ink-muted">
              {locale === 'bn' ? 'রঙের থিম নির্বাচন করুন' : 'Choose Color Theme'}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {THEMES.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onThemeChange(item.id)}
                    className={`p-3 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'tab-keycap-active'
                        : 'surface-well hover:border-accent-themed'
                    }`}
                  >
                    <span className="flex items-center shrink-0">
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: item.swatches[0] }}
                      />
                      <span
                        className="w-4 h-4 -ml-1.5 rounded-full border border-black/20"
                        style={{ backgroundColor: item.swatches[1] }}
                      />
                    </span>
                    <span className="text-xs font-medium text-ink truncate">
                      {locale === 'bn' ? item.labelBn : item.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Antigravity Motion Toggle */}
          <div className="space-y-2.5 pt-5 border-t border-hairline">
            <h3 className="text-xs font-semibold text-ink-muted">
              {locale === 'bn' ? 'Antigravity ফ্লোটিং মোশন' : 'Antigravity Floating Motion'}
            </h3>
            <div className="inline-flex items-center gap-1 p-1 surface-well rounded-lg">
              <button
                type="button"
                onClick={() => onMotionChange(true)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  smoothMotion ? 'tab-keycap-active' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {locale === 'bn' ? 'চালু (Smooth)' : 'Smooth'}
              </button>
              <button
                type="button"
                onClick={() => onMotionChange(false)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  !smoothMotion ? 'tab-keycap-active' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {locale === 'bn' ? 'স্থির (Calm)' : 'Calm'}
              </button>
            </div>
          </div>

          {/* n8n Hub Webhook URL Settings */}
          <div className="space-y-3.5 pt-5 border-t border-hairline">
            <div className="flex items-center gap-2">
              <Link2 className="w-3.5 h-3.5 text-accent-themed" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-ink-muted">
                {locale === 'bn'
                  ? 'n8n Hub Webhook URL (পরিবর্তনযোগ্য)'
                  : 'n8n Hub Webhook URL (Editable)'}
              </h3>
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1">
                {locale === 'bn' ? 'Base URL (https://)' : 'Base URL (https://)'}
              </label>
              <input
                type="url"
                value={n8nConfig.baseUrl}
                onChange={(e) => onN8nChange({ ...n8nConfig, baseUrl: e.target.value })}
                placeholder="https://your-n8n.app.n8n.cloud/webhook/"
                className="w-full px-3 py-2 text-xs font-mono surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1">
                {locale === 'bn' ? 'Webhook Path' : 'Webhook Path'}
              </label>
              <input
                type="text"
                value={n8nConfig.webhookPath}
                onChange={(e) => onN8nChange({ ...n8nConfig, webhookPath: e.target.value })}
                placeholder="masterdar"
                className="w-full px-3 py-2 text-xs font-mono surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="p-2.5 rounded-lg code-screen text-[11px] font-mono break-all">
              {combinedHubUrl || '—'}
            </div>
            <p className="text-[11px] leading-relaxed text-ink-muted">
              {locale === 'bn'
                ? 'এই পরিবর্তন লাইভ হাব-এ সাথে সাথে কার্যকর হবে। স্থায়ী করতে নিচে থেকে portfolio_config.json ডাউনলোড করুন অথবা python3 manage_portfolio.py n8n চালান।'
                : 'Changes apply immediately to the live Hub. Download portfolio_config.json below or run python3 manage_portfolio.py n8n to persist.'}
            </p>
          </div>

          {/* Live Profile Text Editor */}
          <div className="space-y-4 pt-5 border-t border-hairline">
            <h3 className="text-xs font-semibold text-ink-muted">
              {locale === 'bn'
                ? 'ফ্রন্ট পেজ পরিচিতি লাইভ এডিট'
                : 'Live Front-Page Identity Editor'}
            </h3>

            <div>
              <label className="block text-xs text-ink-secondary mb-1">
                {locale === 'bn' ? 'নাম (বাংলা)' : 'Name (Bangla)'}
              </label>
              <input
                type="text"
                value={profile.nameBn}
                onChange={(e) => onProfileChange({ ...profile, nameBn: e.target.value })}
                className="w-full px-3 py-2 text-sm surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1">
                {locale === 'bn' ? 'শিরোনাম (বাংলা)' : 'Headline (Bangla)'}
              </label>
              <textarea
                rows={2}
                value={profile.headlineBn}
                onChange={(e) => onProfileChange({ ...profile, headlineBn: e.target.value })}
                className="w-full px-3 py-2 text-sm surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1">
                {locale === 'bn' ? 'পরিচিতি ও হুক (বাংলা)' : 'Hook / Bio (Bangla)'}
              </label>
              <textarea
                rows={3}
                value={profile.hookBn}
                onChange={(e) => onProfileChange({ ...profile, hookBn: e.target.value })}
                className="w-full px-3 py-2 text-sm surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-xs text-ink-secondary mb-1">
                {locale === 'bn' ? 'যোগাযোগ ইমেইল' : 'Contact Email'}
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => onProfileChange({ ...profile, email: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono surface-well rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-hairline flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleDownloadConfig}
            className="w-full py-2.5 px-4 text-sm rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer btn-anodized"
          >
            <Download className="w-4 h-4" />
            {locale === 'bn'
              ? 'আপডেটেড portfolio_config.json ডাউনলোড'
              : 'Download Updated portfolio_config.json'}
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="w-full py-2 px-4 text-xs font-medium rounded-lg inline-flex items-center justify-center gap-1.5 text-ink-secondary hover:text-ink cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {locale === 'bn' ? 'ডিফল্ট সেটিংসে ফিরে যান' : 'Reset to Defaults'}
          </button>
        </div>
      </aside>
    </div>
  );
}
