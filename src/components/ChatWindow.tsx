import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import {
  PROFILE_META,
  buildHubUrl,
  type N8nConfig,
  type ProjectEntry,
} from '../config/projects';
import type { Locale } from '../data/copy';
import { executeHubQuery } from '../lib/projectUtils';
import {
  buildFullPortfolioContextText,
  detectHubIntent,
  generateLocalSmartReply,
  type PortfolioChatContext,
} from '../lib/portfolioChatbot';

type MessageSource = 'ai' | 'hub' | 'knowledge';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: MessageSource;
  images?: string[];
}

interface ChatWindowProps {
  locale: Locale;
  isOpen: boolean;
  pendingPrompt?: string | null;
  onConsumePrompt?: () => void;
  onToggle: (open: boolean) => void;
  profile: PortfolioChatContext['profile'];
  n8nConfig: N8nConfig;
  isCustomEndpoint: boolean;
  allProjects: ProjectEntry[];
}

const STARTER_PROMPTS: Record<Locale, string[]> = {
  bn: [
    'আপনি কে ও কী কী কাজ করেন?',
    'আমার পোর্টফোলিওতে কী কী প্রজেক্ট আছে?',
    'নতুন প্রজেক্ট কীভাবে যোগ করব?',
    'ঢাকার আবহাওয়া কেমন?',
  ],
  en: [
    'Who are you and what services do you offer?',
    'What projects are in this portfolio?',
    'How do I add a new project?',
    'Weather in Dhaka',
  ],
};

function makeWelcomeMessage(locale: Locale, ownerBn: string, ownerEn: string): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    source: 'knowledge',
    content:
      locale === 'bn'
        ? `নমস্কার! আমি **${ownerBn}**-এর বুদ্ধিমান পোর্টফোলিও সহকারী। আমার সম্পর্কে, প্রতিটি প্রজেক্ট, n8n অটোমেশন, নতুন প্রজেক্ট যোগ করার নিয়ম—অথবা সরাসরি **ঢাকার আবহাওয়া** ও **ইতিহাস** নিয়ে প্রশ্ন করতে পারেন!`
        : `Hello! I am the intelligent portfolio assistant for **${ownerEn}**. Ask me about my background, every project, n8n workflows, how to add new projects—or live **weather** & **history** queries!`,
  };
}

function renderInlineFormatting(text: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)>,]+)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-black/35 text-[#f5b82e] font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#f5b82e] underline break-all hover:text-[#ffd166]"
        >
          {part}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function sourceBadgeLabel(source: MessageSource | undefined, locale: Locale): string | null {
  if (!source) return null;
  if (source === 'ai') return locale === 'bn' ? 'Gemini AI' : 'Gemini AI';
  if (source === 'hub') return locale === 'bn' ? 'Live n8n Hub' : 'Live n8n Hub';
  return locale === 'bn' ? 'পোর্টফোলিও গাইড' : 'Portfolio Guide';
}

export function ChatWindow({
  locale,
  isOpen,
  pendingPrompt,
  onConsumePrompt,
  onToggle,
  profile,
  n8nConfig,
  isCustomEndpoint,
  allProjects,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    makeWelcomeMessage(locale, profile.nameBn, profile.nameEn),
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const chatCtx: PortfolioChatContext = {
    locale,
    profile,
    n8nConfig,
    allProjects,
  };

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [makeWelcomeMessage(locale, profile.nameBn, profile.nameEn)];
      }
      return prev;
    });
  }, [locale, profile.nameBn, profile.nameEn]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        inputRef.current?.focus();
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onToggle(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onToggle]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setIsSending(true);

    const hubUrl = buildHubUrl(n8nConfig.baseUrl, n8nConfig.webhookPath);
    const isStaticHost =
      typeof window !== 'undefined' &&
      (window.location.hostname.endsWith('github.io') ||
        window.location.hostname.endsWith('netlify.app') ||
        window.location.hostname.endsWith('pages.dev'));

    try {
      // Tier 1: Direct Live n8n Masterdar Hub intent (weather / history / image)
      const hubIntent = detectHubIntent(clean);
      if (hubIntent && hubUrl) {
        try {
          const outcome = await executeHubQuery({
            hubUrl,
            type: hubIntent.type,
            query: hubIntent.query,
            isCustomEndpoint,
            timeoutMs: Math.min(n8nConfig.timeoutMs, 35000),
          });
          if (outcome.ok) {
            const imgs = Array.isArray(outcome.data.images)
              ? outcome.data.images.filter(
                  (u): u is string => typeof u === 'string' && u.startsWith('http')
                )
              : undefined;
            const replyText =
              typeof outcome.data.reply === 'string' && outcome.data.reply.trim()
                ? outcome.data.reply.trim()
                : imgs && imgs.length > 0
                  ? locale === 'bn'
                    ? `"${hubIntent.query}"-এর জন্য **${imgs.length}টি** ছবি পাওয়া গেছে:`
                    : `Found **${imgs.length}** images for "${hubIntent.query}":`
                  : null;
            if (replyText) {
              setMessages((prev) => [
                ...prev,
                {
                  id: `a-${Date.now()}`,
                  role: 'assistant',
                  source: 'hub',
                  content: replyText,
                  images: imgs,
                },
              ]);
              return;
            }
          }
        } catch {
          // Fall through cleanly to Gemini AI / Smart Local Guide
        }
      }

      // Tier 2: Backend Gemini AI with full live portfolio context (skipped on static hosts)
      if (!isStaticHost) {
        try {
          const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              locale,
              portfolioContext: buildFullPortfolioContextText(chatCtx),
              messages: nextMessages
                .filter((m) => m.id !== 'welcome')
                .map((m) => ({ role: m.role, content: m.content })),
            }),
            signal: AbortSignal.timeout(25000),
          });

          if (response.ok) {
            const data = (await response.json()) as { reply?: string };
            if (data.reply?.trim()) {
              setMessages((prev) => [
                ...prev,
                {
                  id: `a-${Date.now()}`,
                  role: 'assistant',
                  source: 'ai',
                  content: data.reply!.trim(),
                },
              ]);
              return;
            }
          }
        } catch {
          // Fall through gracefully to Tier 3 Smart Local Knowledge Engine
        }
      }

      // Tier 3: Smart Local Portfolio Knowledge Engine (100% reliable everywhere!)
      const localReply = generateLocalSmartReply(clean, chatCtx);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          source: 'knowledge',
          content: localReply,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingPrompt && !isSending) {
      const promptToRun = pendingPrompt;
      onConsumePrompt?.();
      void sendMessage(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingPrompt]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const handleReset = () => {
    setMessages([makeWelcomeMessage(locale, profile.nameBn, profile.nameEn)]);
    setInput('');
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label={locale === 'bn' ? 'চ্যাট উইন্ডো খুলুন' : 'Open chat window'}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full btn-anodized cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <span className="w-8 h-8 rounded-full overflow-hidden border border-black/25 bg-[#0b1429] shrink-0 flex items-center justify-center">
            {!avatarFailed ? (
              <img
                src={PROFILE_META.photoPath}
                alt={profile.nameEn}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <MessageSquare className="w-4 h-4 text-accent-themed" />
            )}
          </span>
          <span className="text-sm font-semibold whitespace-nowrap">
            {locale === 'bn' ? 'চ্যাট করুন' : 'Chat'}
          </span>
        </button>
      )}

      {isOpen && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label={locale === 'bn' ? 'মাস্টারদার AI চ্যাট উইন্ডো' : 'Masterdar AI Chat Window'}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[560px] max-h-[84vh] flex flex-col rounded-2xl overflow-hidden media-frame-portrait"
        >
          <div className="px-4 py-3.5 bg-[#0c1a38] border-b border-white/[0.1] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-[#f5b82e]/60 bg-[#060b17] shrink-0">
                {!avatarFailed ? (
                  <img
                    src={PROFILE_META.photoPath}
                    alt={locale === 'bn' ? profile.nameBn : profile.nameEn}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#f5b82e]">
                    MS
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="font-display text-[15px] font-bold text-[#f4f7fc] leading-tight truncate">
                  {locale === 'bn' ? 'মাস্টারদার AI চ্যাট' : 'Masterdar AI Chat'}
                </div>
                <div className="text-[11px] text-[#f5b82e] truncate">
                  {locale === 'bn'
                    ? `${allProjects.length}টি প্রজেক্ট · n8n Hub · স্মার্ট সহকারী`
                    : `${allProjects.length} projects · n8n Hub · Smart Assistant`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title={locale === 'bn' ? 'চ্যাট রিসেট করুন' : 'Reset chat'}
                aria-label={locale === 'bn' ? 'চ্যাট রিসেট করুন' : 'Reset chat'}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#c2cde0] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label={locale === 'bn' ? 'চ্যাট বন্ধ করুন' : 'Close chat'}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#c2cde0] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#071022]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const badge = !isUser ? sourceBadgeLabel(msg.source, locale) : null;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-[#2563eb] text-white rounded-br-sm shadow-sm'
                        : 'bg-[#102042] border border-white/[0.1] text-[#eaf0fa] rounded-bl-sm'
                    }`}
                  >
                    <div>{renderInlineFormatting(msg.content)}</div>
                    {msg.images && msg.images.length > 0 && (
                      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                        {msg.images.slice(0, 4).map((imgUrl, idx) => (
                          <a
                            key={`${imgUrl}-${idx}`}
                            href={imgUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="aspect-[4/3] rounded-lg overflow-hidden border border-white/10 block"
                          >
                            <img
                              src={imgUrl}
                              alt={`Result ${idx + 1}`}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    )}
                    {badge && msg.id !== 'welcome' && (
                      <div className="mt-1.5 pt-1 border-t border-white/[0.06] text-[10px] font-mono text-[#93a3bf]">
                        {badge}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-[#102042] border border-white/[0.1] text-xs text-[#93a3bf]">
                  {locale === 'bn' ? 'উত্তর তৈরি হচ্ছে...' : 'Thinking...'}
                </div>
              </div>
            )}

            {messages.length === 1 && !isSending && (
              <div className="pt-2 space-y-2">
                <div className="text-[11px] text-[#93a3bf]">
                  {locale === 'bn' ? 'দ্রুত প্রশ্ন করুন:' : 'Quick prompts:'}
                </div>
                <div className="flex flex-col gap-1.5">
                  {STARTER_PROMPTS[locale].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left px-3 py-2 rounded-xl text-xs text-[#d6e2f5] bg-[#0e1b38] border border-white/[0.1] hover:border-[#f5b82e]/50 hover:text-white transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#0c1a38] border-t border-white/[0.1] flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                locale === 'bn' ? 'যেকোনো প্রশ্ন লিখুন...' : 'Ask anything about me or my projects...'
              }
              className="flex-1 resize-none px-3.5 py-2.5 text-sm bg-[#050a14] border border-white/[0.1] rounded-xl text-[#f4f7fc] placeholder:text-[#8fa0be] focus:outline-none focus:ring-2 focus:ring-[#f5b82e]/70 max-h-24"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label={locale === 'bn' ? 'বার্তা পাঠান' : 'Send message'}
              className="w-10 h-10 shrink-0 rounded-xl inline-flex items-center justify-center btn-anodized disabled:opacity-45 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
