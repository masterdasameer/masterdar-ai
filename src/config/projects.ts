/**
 * Masterdar AI — Central Portfolio Configuration
 *
 * EASY PYTHON CUSTOMIZATION:
 * Edit `portfolio_config.json` directly OR run:
 *   python3 manage_portfolio.py profile
 *   python3 manage_portfolio.py add
 *   python3 manage_portfolio.py sync
 *   python3 manage_portfolio.py check
 *
 * SECURITY RULE:
 * Never place API keys, OAuth tokens, passwords, or private webhook URLs here.
 */

import portfolioData from '../../portfolio_config.json';

export type ProjectStatus = 'planned' | 'in-progress' | 'completed';

export interface ProjectEntry {
  id: string;
  title: string;
  bengaliTitle: string;
  description: string;
  bengaliDescription: string;
  category: string;
  categoryBn?: string;
  status: ProjectStatus;
  path: string;
  workflowExportPath: string;
  publicWebhookUrl: string;
  githubUrl?: string;
  httpMethod?: 'GET' | 'POST';
  hubType?: 'weather' | 'history' | 'image';
  requiredCredentials: string[];
  imageUrl?: string;
  imageAlt?: string;
  sampleRequest: Record<string, unknown>;
  sampleResponse: Record<string, unknown>;
  readmeKey: string;
  workflowKey: string;
  quickPromptBn?: string;
  quickPromptEn?: string;
  isLocalPreview?: boolean;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  bengaliTitle: string;
  deliverable: string;
  bengaliDeliverable: string;
  status: ProjectStatus;
}

export interface SecurityCheckItem {
  id: string;
  label: string;
  bengaliLabel: string;
}

export interface N8nConfig {
  baseUrl: string;
  webhookPath: string;
  timeoutMs: number;
}

export function buildHubUrl(baseUrl: string, webhookPath: string): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  const cleanPath = webhookPath.trim().replace(/^\/+/, '');
  if (!cleanBase) return '';
  return cleanPath ? `${cleanBase}/${cleanPath}` : cleanBase;
}

export const SITE_META = portfolioData.site;

declare global {
  interface Window {
    APP_CONFIG?: {
      WEBHOOK_URL?: string;
      IMAGE_URL?: string;
      TIMEOUT_MS?: number;
    };
  }
}

function readRuntimeN8nDefaults(): N8nConfig {
  const defaultBase = portfolioData.n8n?.baseUrl ?? 'https://chinno-pothik.app.n8n.cloud/webhook/';
  const defaultPath = portfolioData.n8n?.webhookPath ?? 'masterdar';
  const defaultTimeout = portfolioData.n8n?.timeoutMs ?? 90000;

  if (typeof window !== 'undefined' && window.APP_CONFIG?.WEBHOOK_URL) {
    try {
      const parsed = new URL(window.APP_CONFIG.WEBHOOK_URL);
      const segments = parsed.pathname.split('/').filter(Boolean);
      const webhookPath = segments.pop() || defaultPath;
      const baseUrl = `${parsed.origin}/${segments.join('/')}${segments.length ? '/' : ''}`;
      return {
        baseUrl,
        webhookPath,
        timeoutMs: window.APP_CONFIG.TIMEOUT_MS ?? defaultTimeout,
      };
    } catch {
      // fall through to portfolioData defaults
    }
  }

  return {
    baseUrl: defaultBase,
    webhookPath: defaultPath,
    timeoutMs: defaultTimeout,
  };
}

export const N8N_CONFIG: N8nConfig = readRuntimeN8nDefaults();
export const PROFILE_META = portfolioData.profile;
export const SERVICES_LIST = portfolioData.services;
export const MARKETPLACE_LINKS = portfolioData.marketplaceLinks;

export const STARTER_PROJECTS: ProjectEntry[] = portfolioData.projects.map((item) => ({
  ...item,
  status: item.status as ProjectStatus,
  httpMethod: ((item as { httpMethod?: string }).httpMethod === 'POST' ? 'POST' : 'GET') as 'GET' | 'POST',
}));

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 'Phase 0',
    title: 'Proposal & Planning',
    bengaliTitle: 'প্রস্তাবনা ও পরিকল্পনা',
    deliverable: 'Goals, Version 1 scope, folder structure, and security baseline finalised.',
    bengaliDeliverable: 'লক্ষ্য, Version 1 scope, folder structure ও নিরাপত্তার নিয়ম স্থির করা।',
    status: 'completed',
  },
  {
    phase: 'Phase 1',
    title: 'Repository Foundation',
    bengaliTitle: 'রিপোজিটরি ভিত্তি',
    deliverable: 'Folders, README, Python config CLI, and sanitized export blueprints.',
    bengaliDeliverable: 'Folder structure, README, Python config CLI ও sanitized blueprint তৈরি।',
    status: 'completed',
  },
  {
    phase: 'Phase 2',
    title: 'Homepage UI',
    bengaliTitle: 'হোমপেজ ইন্টারফেস',
    deliverable: 'Responsive dark-studio layout, personal identity, bilingual toggle, and directory.',
    bengaliDeliverable: 'হাইপার-রিয়ালিস্টিক লেআউট, নিজস্ব পরিচয়, বাংলা/ইংরেজি টোগল ও প্রজেক্ট গ্রিড।',
    status: 'completed',
  },
  {
    phase: 'Phase 3',
    title: 'First Project Blocks',
    bengaliTitle: 'প্রথম প্রজেক্ট মডিউলসমূহ',
    deliverable: 'Weather & History and Image Search cards, docs, and webhook contract views.',
    bengaliDeliverable: 'Weather & History ও Image Search কার্ড, ডকুমেন্টেশন ও webhook contract।',
    status: 'in-progress',
  },
  {
    phase: 'Phase 4',
    title: 'n8n Integration',
    bengaliTitle: 'n8n সংযোগ ও পরীক্ষা',
    deliverable: 'Verify webhook request/response format, CORS headers, and error feedback.',
    bengaliDeliverable: 'Webhook request/response, CORS এবং error handling পরীক্ষা করা।',
    status: 'planned',
  },
  {
    phase: 'Phase 5',
    title: 'Workflow Migration',
    bengaliTitle: 'ওয়ার্ফ্লো মাইগ্রেশন',
    deliverable: 'Import sanitized JSON, attach credentials inside n8n, test, and activate.',
    bengaliDeliverable: 'Sanitized JSON import, n8n credentials সংযুক্তি, টেস্ট ও activation।',
    status: 'planned',
  },
  {
    phase: 'Phase 6',
    title: 'Deployment',
    bengaliTitle: 'লাইভ প্রকাশনা',
    deliverable: 'Connect GitHub to static hosting, verify HTTPS URL, and smoke test layouts.',
    bengaliDeliverable: 'GitHub-linked hosting, HTTPS live URL ও desktop/mobile smoke test।',
    status: 'planned',
  },
  {
    phase: 'Phase 7',
    title: 'Continuous Portfolio Growth',
    bengaliTitle: 'ধারাবাহিক সম্প্রসারণ',
    deliverable: 'Add each new module with `python3 manage_portfolio.py add` and push to GitHub.',
    bengaliDeliverable: 'প্রতিটি নতুন homework-এর জন্য `python3 manage_portfolio.py add` দিয়ে মডিউল যুক্ত করা।',
    status: 'planned',
  },
  {
    phase: 'Version 2+',
    title: 'Future Extensions',
    bengaliTitle: 'ভবিষ্যৎ সম্প্রসারণ',
    deliverable: 'Python services, databases, custom APIs, or AI agent orchestration as needed.',
    bengaliDeliverable: 'প্রয়োজন অনুযায়ী Python backend, database বা custom AI agent যোগ করা।',
    status: 'planned',
  },
];

export const SECURITY_CHECKLIST: SecurityCheckItem[] = [
  {
    id: 'no-secrets-repo',
    label: 'Run `python3 manage_portfolio.py check` to verify zero secrets exist in the repo.',
    bengaliLabel: '`python3 manage_portfolio.py check` চালিয়ে নিশ্চিত করুন কোনো secret নেই।',
  },
  {
    id: 'n8n-vault',
    label: 'Store all external provider credentials strictly inside n8n Credentials.',
    bengaliLabel: 'সব external provider credential শুধু n8n Credentials-এ সংরক্ষণ করুন।',
  },
  {
    id: 'sanitized-json',
    label: 'Inspect every workflow JSON export before committing to GitHub.',
    bengaliLabel: 'GitHub-এ commit করার আগে প্রতিটি workflow JSON export যাচাই করুন।',
  },
  {
    id: 'no-admin-url',
    label: 'Keep n8n editor and administrative URLs out of public frontend files.',
    bengaliLabel: 'n8n editor বা admin URL কখনো public frontend file-এ রাখবেন না।',
  },
  {
    id: 'https-cors',
    label: 'Use HTTPS endpoints, restrict CORS origins, and validate incoming webhook payloads.',
    bengaliLabel: 'HTTPS endpoint ব্যবহার করুন, CORS সীমাবদ্ধ করুন এবং incoming input যাচাই করুন।',
  },
  {
    id: 'hosting-limits',
    label: 'Review your hosting provider’s free-tier limits, build quota, and terms before publishing.',
    bengaliLabel: 'Publish করার আগে hosting provider-এর বর্তমান free-tier limit ও শর্ত যাচাই করুন।',
  },
];

export const ARCHITECTURE_STEPS = [
  {
    number: '01',
    title: 'Edit via Python',
    bengaliTitle: 'Python দিয়ে কাস্টমাইজ',
    detail: 'Update your profile or add modules cleanly via `manage_portfolio.py`.',
    bengaliDetail: '`manage_portfolio.py` দিয়ে সহজেই প্রোফাইল ও নতুন মডিউল আপডেট করুন।',
  },
  {
    number: '02',
    title: 'Read Central Config',
    bengaliTitle: 'কেন্দ্রীয় কনফিগ পড়া',
    detail: 'The portfolio renders cards directly from non-secret `portfolio_config.json`.',
    bengaliDetail: 'গোপন তথ্যবিহীন `portfolio_config.json` থেকে স্বয়ংক্রিয়ভাবে কার্ড তৈরি হয়।',
  },
  {
    number: '03',
    title: 'Inspect Module',
    bengaliTitle: 'মডিউল নির্বাচন',
    detail: 'Visitor opens docs, expected payloads, or the module webhook tester.',
    bengaliDetail: 'কার্ডে ক্লিক করে ডকুমেন্টেশন, blueprint ও tester খোলা যায়।',
  },
  {
    number: '04',
    title: 'Call Public Webhook',
    bengaliTitle: 'Webhook অনুরোধ',
    detail: 'Browser sends validated JSON input to that module’s public n8n URL.',
    bengaliDetail: 'ব্রাউজার যাচাইকৃত JSON ডেটা n8n webhook-এ পাঠায়।',
  },
  {
    number: '05',
    title: 'Execute in n8n',
    bengaliTitle: 'n8n প্রসেসিং',
    detail: 'n8n uses its private credential vault and returns a clean JSON response.',
    bengaliDetail: 'n8n নিরাপদ credential ব্যবহার করে ফলাফল ফেরত দেয়।',
  },
  {
    number: '06',
    title: 'Version Blueprint',
    bengaliTitle: 'Sanitized ব্যাকআপ',
    detail: 'Only sanitized JSON exports (without secrets) are committed to GitHub.',
    bengaliDetail: 'গোপন তথ্য বাদ দিয়ে sanitized JSON export GitHub-এ থাকে।',
  },
];
