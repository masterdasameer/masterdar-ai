import type { ProjectStatus } from '../config/projects';

export type Locale = 'bn' | 'en';

export const STATUS_LABELS: Record<Locale, Record<ProjectStatus, string>> = {
  bn: {
    planned: 'পরিকল্পিত',
    'in-progress': 'চলমান',
    completed: 'সম্পন্ন',
  },
  en: {
    planned: 'Planned',
    'in-progress': 'In Progress',
    completed: 'Completed',
  },
};

export const UI_COPY = {
  bn: {
    nav: {
      projects: 'প্রজেক্টসমূহ',
      workflows: 'ওয়ার্ফ্লো',
      roadmap: 'রোডম্যাপ',
      docs: 'ডকুমেন্টস',
      addProject: 'প্রজেক্ট যোগ',
    },
    hero: {
      langLabel: 'ভাষা',
      primaryCta: 'প্রজেক্টসমূহ দেখুন',
      secondaryCta: 'যোগাযোগ করুন',
      focusHeading: 'কাজের ক্ষেত্র ও আগ্রহ',
      stats: [
        { label: 'প্রাথমিক মডিউল' },
        { label: 'Sanitized Blueprint' },
        { label: 'ব্রাউজারে সংরক্ষিত Secret' },
        { label: 'রোডম্যাপ ধাপ' },
      ],
    },
    projects: {
      heading: 'প্রজেক্ট ডিরেক্টরি',
      subheading:
        'প্রতিটি কার্ড `portfolio_config.json` থেকে তৈরি হয়। Python CLI অথবা নতুন entry যোগ করেই পোর্টফোলিও বাড়ানো যাবে।',
      allFilter: 'সবগুলো',
      searchPlaceholder: 'মডিউল খুঁজুন...',
      inspectCta: 'বিস্তারিত দেখুন',
      previewNote: 'লোকাল প্রিভিউ',
      emptyState: 'এই ফিল্টারে কোনো মডিউল পাওয়া যায়নি।',
      resetFilters: 'ফিল্টার রিসেট করুন',
      nextCardTitle: 'পরবর্তী মডিউল যোগ করুন',
      nextCardBody:
        'নতুন মডিউলের JSON entry তৈরি করুন অথবা `python3 manage_portfolio.py add` চালিয়ে সহজেই যুক্ত করুন।',
      nextCardCta: 'Entry Builder খুলুন',
    },
    workflows: {
      heading: 'আর্কিটেকচার ও n8n ওয়ার্ফ্লো',
      subheading:
        'Browser code রাখুন static ও public। External API call-গুলো n8n webhook দিয়ে পাঠান এবং গোপন তথ্য শুধু n8n Credentials-এ সংরক্ষণ করুন।',
      viewerHeading: 'Sanitized Blueprint Exports',
      viewerNote: 'শুধু credential-এর নাম। JSON ফাইলে কোনো API key বা private token নেই।',
      copyJson: 'JSON কপি',
      copied: 'কপি হয়েছে',
      downloadJson: '.json ডাউনলোড',
      securityHeading: 'প্রকাশের আগে নিরাপত্তা চেকলিস্ট',
      securityProgress: 'যাচাইকৃত',
      credentialsLabel: 'প্রয়োজনীয় credentials (শুধু নাম)',
    },
    pythonBox: {
      heading: 'Python দিয়ে সহজ কাস্টমাইজেশন',
      subheading:
        'কোডে হাত না দিয়েই আপনার প্রোফাইল, হুক বা নতুন প্রজেক্ট আপডেট করতে `manage_portfolio.py` ব্যবহার করুন।',
      downloadPy: 'manage_portfolio.py ডাউনলোড',
    },
    roadmap: {
      heading: 'বাস্তবায়ন রোডম্যাপ',
      subheading:
        'প্রস্তাবনা থেকে শুরু করে static hosting এবং ধারাবাহিকভাবে নতুন homework যুক্ত করার পূর্ণাঙ্গ ধাপসমূহ।',
      colPhase: 'ধাপ',
      colDeliverable: 'কাজের বিবরণ',
      colStatus: 'অবস্থা',
    },
    docs: {
      heading: 'রিপোজিটরি ডকুমেন্টেশন ও Python টুল',
      subheading:
        'Publish করার আগে `portfolio_config.json`, `manage_portfolio.py` এবং অন্যান্য ফাইল এখান থেকেই পড়ুন, কপি করুন বা ডাউনলোড করুন।',
      copyFile: 'ফাইল কপি',
      downloadFile: 'ডাউনলোড',
    },
    modal: {
      tabs: {
        overview: 'সংক্ষিপ্ত তথ্য',
        workflow: 'Workflow JSON',
        tester: 'Webhook Tester',
        readme: 'README',
      },
      projectDir: 'প্রজেক্ট ফোল্ডার',
      workflowExport: 'Sanitized Workflow ফাইল',
      credentialsHeading: 'প্রয়োজনীয় Credentials (শুধু নাম — n8n-এ সেট করুন)',
      noCreds: 'এখনো কোনো credential যুক্ত করা হয়নি',
      sampleReq: 'নমুনা Request Payload',
      sampleRes: 'প্রত্যাশিত Response Format',
      previewHint:
        'এটি লোকাল প্রিভিউ। স্থায়ীভাবে যোগ করতে `portfolio_config.json`-এ পেস্ট করুন বা Python CLI ব্যবহার করুন।',
      removePreview: 'প্রিভিউ মুছে ফেলুন',
      sanitizedNote: 'Sanitized blueprint — কোনো API key বা private credential এতে সংযুক্ত নেই।',
      copyReadme: 'README কপি',
      downloadMd: '.md ডাউনলোড',
      testerLead:
        'আপনার প্রকাশিত public HTTPS n8n webhook URL দিয়ে সরাসরি ব্রাউজার থেকে POST অনুরোধ পরীক্ষা করুন। URL-টি শুধু আপনার ব্রাউজারেই থাকে।',
      webhookLabel: 'Public n8n Webhook URL',
      payloadLabel: 'JSON Request Body',
      resetPayload: 'নমুনা JSON ফিরিয়ে আনুন',
      sendPost: 'POST অনুরোধ পাঠান',
      sending: 'পাঠানো হচ্ছে...',
      closeLabel: 'বন্ধ করুন',
    },
    builder: {
      heading: 'নতুন মডিউল Entry Builder',
      subheading:
        '`portfolio_config.json` অথবা `public/config.js`-এর জন্য ready-to-paste entry তৈরি করুন এবং লাইভ প্রিভিউ দেখুন।',
      titleEn: 'মডিউলের নাম (English)',
      titleBn: 'মডিউলের নাম (বাংলা — ঐচ্ছিক)',
      folderId: 'ফোল্ডার ID (slug)',
      category: 'বিভাগ',
      status: 'অবস্থা',
      description: 'সংক্ষিপ্ত বিবরণ',
      credentials: 'Credential নামসমূহ (কমা দিয়ে — গোপন key নয়)',
      webhookUrl: 'Public Webhook URL (ঐচ্ছিক, গোপন নয়)',
      copySnippet: 'Snippet কপি',
      cancel: 'বাতিল',
      submit: 'লোকাল প্রিভিউতে যোগ করুন',
      errorRequired: 'অনুগ্রহ করে মডিউলের নাম এবং সংক্ষিপ্ত বিবরণ লিখুন।',
    },
    footer: {
      note: 'মাস্টারদার AI · Masterdar AI · Version 1.0',
      disclaimer: 'ব্রাউজার কোড বা public workflow export-এ কোনো secret সংরক্ষণ করা হয়নি।',
    },
  },
  en: {
    nav: {
      projects: 'Projects',
      workflows: 'Workflows',
      roadmap: 'Roadmap',
      docs: 'Docs',
      addProject: 'Add Project',
    },
    hero: {
      langLabel: 'Language',
      primaryCta: 'Explore Projects',
      secondaryCta: 'Contact Me',
      focusHeading: 'Focus Areas',
      stats: [
        { label: 'Starter Modules' },
        { label: 'Sanitized Blueprints' },
        { label: 'Browser Secrets' },
        { label: 'Roadmap Phases' },
      ],
    },
    projects: {
      heading: 'Project Directory',
      subheading:
        'Every card renders from `portfolio_config.json`. Extend your showcase via the Python CLI or add a new JSON entry without rewriting layouts.',
      allFilter: 'All',
      searchPlaceholder: 'Filter modules...',
      inspectCta: 'Inspect module',
      previewNote: 'Local preview',
      emptyState: 'No modules match the current filter.',
      resetFilters: 'Reset filters',
      nextCardTitle: 'Add your next module',
      nextCardBody:
        'Generate a ready-to-paste JSON entry or run `python3 manage_portfolio.py add` to scaffold the folder and blueprint.',
      nextCardCta: 'Open Entry Builder',
    },
    workflows: {
      heading: 'Architecture & n8n Workflows',
      subheading:
        'Keep browser code static and public. Route external API calls through n8n webhooks and keep secrets strictly inside n8n Credentials.',
      viewerHeading: 'Sanitized Blueprint Exports',
      viewerNote: 'Credential names only. Zero API keys or private tokens stored in JSON.',
      copyJson: 'Copy JSON',
      copied: 'Copied',
      downloadJson: 'Download .json',
      securityHeading: 'Pre-Publish Security Checklist',
      securityProgress: 'verified',
      credentialsLabel: 'Required credentials (names only)',
    },
    pythonBox: {
      heading: 'Customize Easily with Python',
      subheading:
        'Edit your profile, update your marketplace hook, add new projects, and scan for secrets using `manage_portfolio.py` without touching React code.',
      downloadPy: 'Download manage_portfolio.py',
    },
    roadmap: {
      heading: 'Implementation Roadmap',
      subheading:
        'Structured rollout from proposal and Python foundation through live hosting and ongoing module additions.',
      colPhase: 'Phase',
      colDeliverable: 'Deliverable',
      colStatus: 'Status',
    },
    docs: {
      heading: 'Repository Files & Python Tool',
      subheading:
        'Inspect, copy, or download `portfolio_config.json`, `manage_portfolio.py`, and all starter blueprints before publishing.',
      copyFile: 'Copy file',
      downloadFile: 'Download',
    },
    modal: {
      tabs: {
        overview: 'Overview',
        workflow: 'Workflow JSON',
        tester: 'Webhook Tester',
        readme: 'README',
      },
      projectDir: 'Project Directory',
      workflowExport: 'Sanitized Workflow Export',
      credentialsHeading: 'Required Credentials (Names Only — Configure in n8n)',
      noCreds: 'None documented yet',
      sampleReq: 'Sample Request Payload',
      sampleRes: 'Expected Response Format',
      previewHint:
        'Stored in local preview only. Paste into `portfolio_config.json` or use the Python CLI to publish permanently.',
      removePreview: 'Remove preview',
      sanitizedNote: 'Sanitized blueprint — zero API keys or private credentials included.',
      copyReadme: 'Copy README',
      downloadMd: 'Download .md',
      testerLead:
        'Send a live HTTP POST request from your browser to test your public HTTPS n8n webhook URL. Entered URLs stay strictly in your browser.',
      webhookLabel: 'Public n8n Webhook URL',
      payloadLabel: 'JSON Request Body',
      resetPayload: 'Reset sample payload',
      sendPost: 'Send POST Request',
      sending: 'Sending...',
      closeLabel: 'Close',
    },
    builder: {
      heading: 'Project Entry Builder',
      subheading:
        'Generate a ready-to-paste entry for `portfolio_config.json` or `public/config.js` and preview the card live.',
      titleEn: 'Title (English)',
      titleBn: 'Title (Bangla — optional)',
      folderId: 'Folder ID (slug)',
      category: 'Category',
      status: 'Status',
      description: 'Short Description',
      credentials: 'Credential Names Only (comma separated)',
      webhookUrl: 'Public Webhook URL (optional, non-secret)',
      copySnippet: 'Copy Snippet',
      cancel: 'Cancel',
      submit: 'Add to Local Preview',
      errorRequired: 'Please enter a module title and short description.',
    },
    footer: {
      note: 'মাস্টারদার AI · Masterdar AI · Version 1.0',
      disclaimer: 'Zero secrets stored in browser code or public workflow exports.',
    },
  },
};

export function formatNumber(value: string | number, locale: Locale): string {
  const str = String(value);
  if (locale !== 'bn') return str;
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return str.replace(/[0-9]/g, (digit) => map[digit] || digit);
}
