import { useEffect, useState, type FormEvent } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Copy,
  Droplets,
  Image as ImageIcon,
  Link2,
  Loader2,
  Moon,
  Search,
  Send,
  Settings2,
  Sun,
  X,
} from 'lucide-react';
import { buildHubUrl, type N8nConfig } from '../config/projects';
import { formatNumber, type Locale } from '../data/copy';
import { executeHubQuery } from '../lib/projectUtils';

export type HubType = 'weather' | 'history' | 'image';

interface WeatherPayload {
  city?: string;
  country?: string;
  temp?: number;
  humidity?: number;
  code?: number;
  isDay?: number;
}

interface HubResponse {
  reply?: string;
  weather?: WeatherPayload;
  images?: string[];
  endpoint?: string;
  [key: string]: unknown;
}

interface MasterdarHubProps {
  locale: Locale;
  n8nConfig: N8nConfig;
  isCustomEndpoint: boolean;
  activeType: HubType;
  onTypeChange: (type: HubType) => void;
  onOpenCustomizer: () => void;
}

const MAX_QUERY_LEN = 200;

function translateWmoCode(code: number | undefined, locale: Locale): string {
  if (typeof code !== 'number') {
    return locale === 'bn' ? 'আবহাওয়া তথ্য' : 'Current Conditions';
  }
  const map: Record<number, { bn: string; en: string }> = {
    0: { bn: 'পরিষ্কার আকাশ', en: 'Clear sky' },
    1: { bn: 'প্রায় পরিষ্কার', en: 'Mainly clear' },
    2: { bn: 'আংশিক মেঘলা', en: 'Partly cloudy' },
    3: { bn: 'মেঘলা আকাশ', en: 'Overcast' },
    45: { bn: 'কুয়াশাচ্ছন্ন', en: 'Foggy' },
    48: { bn: 'ঘন কুয়াশা', en: 'Depositing rime fog' },
    51: { bn: 'হালকা গুঁড়ি গুঁড়ি বৃষ্টি', en: 'Light drizzle' },
    53: { bn: 'মাঝারি গুঁড়ি বৃষ্টি', en: 'Moderate drizzle' },
    55: { bn: 'ঘন গুঁড়ি বৃষ্টি', en: 'Dense drizzle' },
    61: { bn: 'হালকা বৃষ্টি', en: 'Slight rain' },
    63: { bn: 'মাঝারি বৃষ্টি', en: 'Moderate rain' },
    65: { bn: 'ভারী বৃষ্টি', en: 'Heavy rain' },
    71: { bn: 'হালকা তুষারপাত', en: 'Slight snow' },
    73: { bn: 'মাঝারি তুষারপাত', en: 'Moderate snow' },
    75: { bn: 'ভারী তুষারপাত', en: 'Heavy snow' },
    80: { bn: 'হালকা ঝড়ো বৃষ্টি', en: 'Slight rain showers' },
    81: { bn: 'মাঝারি ঝড়ো বৃষ্টি', en: 'Moderate rain showers' },
    82: { bn: 'তীব্র ঝড়ো বৃষ্টি', en: 'Violent rain showers' },
    95: { bn: 'বজ্রবৃষ্টি', en: 'Thunderstorm' },
    96: { bn: 'শিলাবৃষ্টিসহ বজ্রঝড়', en: 'Thunderstorm with hail' },
    99: { bn: 'তীব্র বজ্র ও শিলাবৃষ্টি', en: 'Severe thunderstorm with hail' },
  };
  const found = map[code];
  if (found) return locale === 'bn' ? found.bn : found.en;
  return locale === 'bn' ? `WMO কোড ${formatNumber(code, locale)}` : `WMO Code ${code}`;
}

const TAB_CONFIG: Record<
  HubType,
  {
    labelBn: string;
    labelEn: string;
    placeholderBn: string;
    placeholderEn: string;
    examplesBn: string[];
    examplesEn: string[];
    hintBn: string;
    hintEn: string;
  }
> = {
  weather: {
    labelBn: 'আবহাওয়া',
    labelEn: 'Weather',
    placeholderBn: 'শহরের নাম লিখুন (যেমন: Dhaka, Kolkata, London)',
    placeholderEn: 'Enter a city name (e.g., Dhaka, Kolkata, London)',
    examplesBn: ['Dhaka', 'Chattogram', 'Kolkata', 'London'],
    examplesEn: ['Dhaka', 'Chattogram', 'Kolkata', 'London'],
    hintBn: 'Open-Meteo ও n8n Masterdar Hub দিয়ে শহরের তাপমাত্রা ও আর্দ্রতা জানুন।',
    hintEn: 'Fetch live city temperature and humidity through Masterdar Hub.',
  },
  history: {
    labelBn: 'ইতিহাস',
    labelEn: 'History',
    placeholderBn: 'ইতিহাসের যেকোনো প্রশ্ন লিখুন (সর্বোচ্চ ২০০ অক্ষর)...',
    placeholderEn: 'Ask a historical question (max 200 characters)...',
    examplesBn: ['পলাশীর যুদ্ধ কেন হয়েছিল?', '১৯৫২ সালের ভাষা আন্দোলন', 'সিপাহী বিদ্রোহ'],
    examplesEn: ['Why did the Battle of Plassey happen?', '1952 Language Movement', 'Indus Valley'],
    hintBn: 'n8n Historian AI Agent-এর মাধ্যমে সংক্ষিপ্ত ও নির্ভুল বাংলা উত্তর পান।',
    hintEn: 'Get concise historical answers from the n8n Historian AI Agent.',
  },
  image: {
    labelBn: 'ছবি খোঁজা',
    labelEn: 'Image Search',
    placeholderBn: 'কীওয়ার্ড লিখুন (যেমন: Dhaka sunset, Himalayas)',
    placeholderEn: 'Enter a keyword (e.g., Dhaka sunset, Himalayas)',
    examplesBn: ['Dhaka sunset', 'Himalayas', 'Minimalist library', 'River boat'],
    examplesEn: ['Dhaka sunset', 'Himalayas', 'Minimalist library', 'River boat'],
    hintBn: 'API key ব্রাউজারে না রেখে নিরাপদ n8n ওয়ার্ফ্লোর মাধ্যমে ছবি খুঁজুন।',
    hintEn: 'Search images securely through n8n without exposing API keys.',
  },
};

export function MasterdarHub({
  locale,
  n8nConfig,
  isCustomEndpoint,
  activeType,
  onTypeChange,
  onOpenCustomizer,
}: MasterdarHubProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<HubResponse | null>(null);
  const [resultType, setResultType] = useState<HubType | null>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [connectionMode, setConnectionMode] = useState<'direct' | 'proxy' | null>(null);
  const [lastQueryPath, setLastQueryPath] = useState<string>('');
  const [showInspector, setShowInspector] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const hubUrl = buildHubUrl(n8nConfig.baseUrl, n8nConfig.webhookPath);
  const tabMeta = TAB_CONFIG[activeType];
  const examples = locale === 'bn' ? tabMeta.examplesBn : tabMeta.examplesEn;

  useEffect(() => {
    if (!lightboxUrl) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxUrl(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [lightboxUrl]);

  const executeQuery = async (type: HubType, rawQ: string) => {
    const trimmed = rawQ.trim();
    if (!trimmed) {
      setErrorMsg(locale === 'bn' ? 'প্রশ্ন বা শহরের নাম ফাঁকা রাখা যাবে না।' : 'Please enter a query first.');
      return;
    }
    if (trimmed.length > MAX_QUERY_LEN) {
      setErrorMsg(
        locale === 'bn'
          ? 'প্রশ্ন ২০০ অক্ষরের মধ্যে লিখুন।'
          : 'Please keep your query within 200 characters.'
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setResult(null);
    setResultType(type);
    setFailedImages({});

    setLastQueryPath(`GET ${hubUrl}?type=${type}&q=${trimmed}`);

    try {
      const outcome = await executeHubQuery({
        hubUrl,
        type,
        query: trimmed,
        isCustomEndpoint,
        timeoutMs: n8nConfig.timeoutMs,
      });
      setStatusCode(outcome.status);
      setLatencyMs(outcome.latencyMs);
      setConnectionMode(outcome.mode);
      setResult(outcome.data as HubResponse);

      if (!outcome.ok) {
        setErrorMsg(
          outcome.error ||
            (locale === 'bn'
              ? `অনুরোধ ব্যর্থ হয়েছে (HTTP ${outcome.status})।`
              : `Request failed (HTTP ${outcome.status}).`)
        );
      }
    } catch (err) {
      setStatusCode(null);
      setConnectionMode(null);
      setErrorMsg(
        locale === 'bn'
          ? `n8n Hub-এর সাথে সংযোগ করা যায়নি (${err instanceof Error ? err.message : 'Network error'})। CORS চালু আছে কিনা যাচাই করুন।`
          : `Unable to reach the n8n Hub (${err instanceof Error ? err.message : 'Network error'}). Check CORS settings on your n8n webhook.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeQuery(activeType, query);
  };

  const handleExampleClick = (example: string) => {
    setQuery(example);
    void executeQuery(activeType, example);
  };

  const handleSwitchTab = (next: HubType) => {
    onTypeChange(next);
    setQuery('');
    setErrorMsg(null);
  };

  const handleCopyReply = async () => {
    if (!result?.reply) return;
    try {
      await navigator.clipboard.writeText(result.reply);
      setCopiedReply(true);
      window.setTimeout(() => setCopiedReply(false), 1800);
    } catch {
      setCopiedReply(false);
    }
  };

  const handleCopyEndpoint = async () => {
    if (!hubUrl) return;
    try {
      await navigator.clipboard.writeText(hubUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      setCopiedUrl(false);
    }
  };

  const shortEndpoint = (() => {
    try {
      const parsed = new URL(hubUrl);
      return `${parsed.host}${parsed.pathname}`;
    } catch {
      return hubUrl;
    }
  })();

  const imageList = Array.isArray(result?.images)
    ? result.images.filter((item): item is string => typeof item === 'string' && item.startsWith('http'))
    : [];

  return (
    <section id="hub" className="py-20 sm:py-24 border-t border-hairline">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-accent-themed">
              Masterdar Hub · Unified n8n Webhook
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              {locale === 'bn' ? 'লাইভ n8n ওয়ার্ফ্লো হাব' : 'Live n8n Workflow Hub'}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              {locale === 'bn'
                ? 'একটি একক n8n webhook URL-এর মাধ্যমে আবহাওয়া, ইতিহাস ও ছবি খোঁজার লাইভ ডেটা নিন। ভবিষ্যতে লিংক বদলালে এক ক্লিকেই আপডেট করুন।'
                : 'Query live weather, history, and images through a single unified n8n webhook URL. Update the endpoint anytime in one place.'}
            </p>
          </div>

          {/* Active Endpoint Bar with One-Click URL Change */}
          <div className="surface-well rounded-xl p-2 pl-3.5 flex flex-wrap items-center gap-2.5 max-w-full">
            <Link2 className="w-4 h-4 text-accent-themed shrink-0" aria-hidden="true" />
            <span
              className="font-mono text-xs text-ink-secondary truncate max-w-[240px] sm:max-w-[300px]"
              title={hubUrl}
            >
              {shortEndpoint}
            </span>
            <button
              type="button"
              onClick={handleCopyEndpoint}
              aria-label={locale === 'bn' ? 'URL কপি করুন' : 'Copy URL'}
              className="w-7 h-7 rounded-md inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-white/[0.06] cursor-pointer"
            >
              {copiedUrl ? (
                <Check className="w-3.5 h-3.5 text-accent-themed" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenCustomizer}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer btn-graphite whitespace-nowrap shrink-0"
            >
              <Settings2 className="w-3.5 h-3.5 text-accent-themed" />
              {locale === 'bn' ? 'URL পরিবর্তন' : 'Change URL'}
            </button>
          </div>
        </div>

        {/* Interactive Hub Workbench */}
        <div className="surface-obsidian rounded-2xl overflow-hidden">
          {/* Segmented Mode Tabs */}
          <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-hairline flex flex-wrap items-center justify-between gap-4">
            <div
              className="inline-flex items-center gap-1 p-1 surface-well rounded-xl overflow-x-auto max-w-full"
              role="tablist"
              aria-label={locale === 'bn' ? 'হাব মডিউল নির্বাচন' : 'Hub module selector'}
            >
              {([
                { id: 'weather' as HubType, Icon: CloudSun },
                { id: 'history' as HubType, Icon: BookOpen },
                { id: 'image' as HubType, Icon: ImageIcon },
              ]).map(({ id, Icon }) => {
                const active = activeType === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSwitchTab(id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'tab-keycap-active' : 'text-ink-muted hover:text-ink-secondary'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    {locale === 'bn' ? TAB_CONFIG[id].labelBn : TAB_CONFIG[id].labelEn}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-ink-muted">
              {locale === 'bn' ? tabMeta.hintBn : tabMeta.hintEn}
            </p>
          </div>

          {/* Query Form & Quick Example Buttons */}
          <div className="p-5 sm:p-6 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    maxLength={MAX_QUERY_LEN}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={locale === 'bn' ? tabMeta.placeholderBn : tabMeta.placeholderEn}
                    aria-label={locale === 'bn' ? tabMeta.placeholderBn : tabMeta.placeholderEn}
                    className="w-full pl-10 pr-16 py-3 text-sm sm:text-[15px] surface-well rounded-xl text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-ink-muted tabular-nums">
                    {formatNumber(query.length, locale)}/{formatNumber(MAX_QUERY_LEN, locale)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-xl cursor-pointer btn-anodized disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {locale === 'bn' ? 'অপেক্ষা করুন...' : 'Sending...'}
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      {locale === 'bn' ? 'তথ্য আনুন' : 'Run Query'}
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-muted mr-1">
                  {locale === 'bn' ? 'দ্রুত উদাহরণ:' : 'Try:'}
                </span>
                {examples.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={loading}
                    onClick={() => handleExampleClick(item)}
                    className="px-3 py-1 text-xs font-medium rounded-lg surface-well text-ink-secondary hover:text-accent-themed hover:border-accent-themed transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </form>

            {/* Honest Error Banner */}
            {errorMsg && (
              <div
                role="alert"
                className="p-4 rounded-xl surface-well border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <p className="text-sm text-ink leading-relaxed">{errorMsg}</p>
                <button
                  type="button"
                  onClick={onOpenCustomizer}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg btn-graphite whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Settings2 className="w-3.5 h-3.5 text-accent-themed" />
                  {locale === 'bn' ? 'নতুন URL সেট করুন' : 'Update URL'}
                </button>
              </div>
            )}

            {/* Live Weather Result Card */}
            {!loading && !errorMsg && result && resultType === 'weather' && (
              <div className="rounded-xl surface-well p-6 space-y-5">
                {result.weather ? (
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-2 text-xs text-accent-themed font-medium">
                        {result.weather.isDay === 1 ? (
                          <Sun className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Moon className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>
                          {result.weather.isDay === 1
                            ? locale === 'bn'
                              ? 'দিনের বেলা'
                              : 'Daytime'
                            : locale === 'bn'
                              ? 'রাতের বেলা'
                              : 'Nighttime'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{translateWmoCode(result.weather.code, locale)}</span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                        {[result.weather.city, result.weather.country].filter(Boolean).join(', ')}
                      </h3>
                      {result.reply && (
                        <p className="text-sm text-ink-secondary">{result.reply}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-8 shrink-0">
                      <div>
                        <div className="font-display text-4xl sm:text-5xl font-bold text-ink tabular-nums">
                          {typeof result.weather.temp === 'number'
                            ? `${formatNumber(result.weather.temp, locale)}°C`
                            : '—'}
                        </div>
                        <div className="text-xs text-ink-muted mt-1">
                          {locale === 'bn' ? 'তাপমাত্রা' : 'Temperature'}
                        </div>
                      </div>
                      <div className="pl-6 border-l border-hairline">
                        <div className="inline-flex items-center gap-1.5 font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                          <Droplets className="w-5 h-5 text-accent-themed" aria-hidden="true" />
                          {typeof result.weather.humidity === 'number'
                            ? `${formatNumber(result.weather.humidity, locale)}%`
                            : '—'}
                        </div>
                        <div className="text-xs text-ink-muted mt-1">
                          {locale === 'bn' ? 'আর্দ্রতা' : 'Humidity'}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-base text-ink leading-relaxed">
                    {result.reply || (locale === 'bn' ? 'শহর খুঁজে পাওয়া যায়নি।' : 'City not found.')}
                  </p>
                )}
              </div>
            )}

            {/* Live History Result Card */}
            {!loading && !errorMsg && result && resultType === 'history' && (
              <div className="rounded-xl surface-well p-6 space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-hairline">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-accent-themed">
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>{locale === 'bn' ? 'ইতিহাসবিদ AI উত্তর' : 'Historian AI Answer'}</span>
                  </div>
                  {result.reply && (
                    <button
                      type="button"
                      onClick={handleCopyReply}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg btn-graphite cursor-pointer"
                    >
                      {copiedReply ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-accent-themed" />
                          {locale === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          {locale === 'bn' ? 'কপি' : 'Copy'}
                        </>
                      )}
                    </button>
                  )}
                </div>
                <p className="text-[15px] sm:text-base leading-[1.85] text-ink whitespace-pre-wrap">
                  {result.reply || (locale === 'bn' ? 'কোনো উত্তর পাওয়া যায়নি।' : 'No answer returned.')}
                </p>
              </div>
            )}

            {/* Live Image Search Gallery */}
            {!loading && !errorMsg && result && resultType === 'image' && (
              <div className="space-y-4">
                {imageList.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {imageList.map((url, idx) => (
                      <button
                        key={`${url}-${idx}`}
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className="group relative aspect-[4/3] w-full rounded-xl overflow-hidden surface-well border border-hairline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {!failedImages[url] ? (
                          <img
                            src={url}
                            alt={`${query || 'Search result'} ${idx + 1}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [url]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-ink-muted">
                            <ImageIcon className="w-6 h-6 mb-2 opacity-60" aria-hidden="true" />
                            <span>{locale === 'bn' ? 'ছবি লোড হয়নি' : 'Image unavailable'}</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl surface-well p-6">
                    <p className="text-base text-ink">
                      {result.reply ||
                        (locale === 'bn' ? 'কোনো ছবি পাওয়া যায়নি।' : 'No images found.')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Collapsible Raw Request & JSON Inspector */}
            {lastQueryPath && (
              <div className="pt-2 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => setShowInspector((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 py-2 text-xs font-mono text-ink-muted hover:text-ink transition-colors cursor-pointer"
                >
                  <span className="truncate text-left">
                    {lastQueryPath}
                    {statusCode !== null && ` · HTTP ${statusCode}`}
                    {latencyMs !== null && ` · ${latencyMs} ms`}
                    {connectionMode && ` · ${connectionMode}`}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    {locale === 'bn' ? 'Raw JSON' : 'Raw JSON'}
                    {showInspector ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
                {showInspector && (
                  <pre className="mt-2 p-4 rounded-xl code-screen text-xs font-mono overflow-x-auto leading-relaxed max-h-[280px]">
                    {result ? JSON.stringify(result, null, 2) : errorMsg || '{}'}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Simple Accessible Image Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={locale === 'bn' ? 'ছবির বড় ভিউ' : 'Image Preview'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxUrl(null);
          }}
        >
          <div className="relative max-w-4xl w-full surface-obsidian rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-hairline flex items-center justify-between gap-3">
              <a
                href={lightboxUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-accent-themed hover:underline truncate"
              >
                {locale === 'bn' ? 'মূল ছবি নতুন ট্যাবে খুলুন' : 'Open original image'}
              </a>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                aria-label={locale === 'bn' ? 'বন্ধ করুন' : 'Close'}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center btn-graphite cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black/40 flex items-center justify-center max-h-[78vh] overflow-hidden">
              <img
                src={lightboxUrl}
                alt={query || 'Full size preview'}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
