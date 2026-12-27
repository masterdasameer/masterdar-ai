import { ArrowUpRight, Mail, MessageSquare } from 'lucide-react';
import { MARKETPLACE_LINKS, PROFILE_META, SERVICES_LIST } from '../config/projects';
import type { Locale } from '../data/copy';

interface ServicesAndContactProps {
  locale: Locale;
  email: string;
  onOpenChat: () => void;
}

export function ServicesAndContact({
  locale,
  email,
  onOpenChat,
}: ServicesAndContactProps) {
  return (
    <>
      {/* Services & Expertise Section inspired by masterdar-ai.netlify.app */}
      <section id="services" className="py-20 sm:py-24 border-t border-hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              {locale === 'bn' ? 'সেবাসমূহ ও বিশেষ দক্ষতা' : 'Services & Technical Focus'}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              {locale === 'bn'
                ? 'মার্কেটপ্লেস ক্লায়েন্ট ও ব্যক্তিগত প্রকল্পের জন্য নিরাপদ, মডুলার এবং সহজে কাস্টমাইজযোগ্য অটোমেশন সমাধান।'
                : 'Modular, secure, and easily customizable automation solutions built for clients and practical learning.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SERVICES_LIST.map((service, idx) => (
              <article
                key={service.id}
                className="surface-obsidian surface-obsidian-hover rounded-2xl p-6 flex flex-col gap-3"
              >
                <span className="font-mono text-xs text-accent-themed tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {locale === 'bn' ? service.titleBn : service.titleEn}
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {locale === 'bn' ? service.descBn : service.descEn}
                </p>
              </article>
            ))}
          </div>

          {/* Core technical skills as clean unboxed typographic row */}
          <div className="pt-6 border-t border-hairline flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-6">
            <span className="text-xs font-medium text-ink-muted whitespace-nowrap shrink-0">
              {locale === 'bn' ? 'প্রযুক্তিগত দক্ষতা:' : 'Core stack:'}
            </span>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {PROFILE_META.skills.join(' · ')}
            </p>
          </div>
        </div>
      </section>

      {/* Marketplace Hire & Contact Hub */}
      <section id="contact" className="py-20 sm:py-24 border-t border-hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="surface-obsidian rounded-2xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-medium text-accent-themed">
                {locale === 'bn' ? 'একসাথে কাজ করি' : "Let's Work Together"}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                {locale === 'bn'
                  ? 'আপনার পরবর্তী অটোমেশন শুরু করতে প্রস্তুত?'
                  : 'Ready to start your next automation?'}
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-ink-secondary max-w-lg">
                {locale === 'bn'
                  ? 'আপনার কাজের প্রক্রিয়াকে সহজ ও স্বয়ংক্রিয় করতে সরাসরি চ্যাট করুন, ইমেইল পাঠান অথবা মার্কেটপ্লেসে যোগাযোগ করুন।'
                  : 'Chat directly with my assistant, send an email, or connect through any marketplace below.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenChat}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm rounded-lg cursor-pointer btn-anodized"
                >
                  <MessageSquare className="w-4 h-4" />
                  {locale === 'bn' ? 'লাইভ চ্যাট শুরু করুন' : 'Start Live Chat'}
                </button>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg btn-graphite"
                >
                  <Mail className="w-4 h-4" />
                  {email}
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MARKETPLACE_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl surface-well hover:border-accent-themed transition-colors flex items-center justify-between gap-3 group"
                >
                  <div>
                    <div className="font-display text-base font-semibold text-ink">
                      {item.label}
                    </div>
                    <div className="text-xs text-ink-muted">
                      {locale === 'bn' ? item.actionBn : item.actionEn}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-accent-themed transition-colors shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
