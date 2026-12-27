import {
  ARCHITECTURE_STEPS,
  MARKETPLACE_LINKS,
  PROFILE_META,
  ROADMAP_PHASES,
  SECURITY_CHECKLIST,
  SERVICES_LIST,
  SITE_META,
  buildHubUrl,
  type N8nConfig,
  type ProjectEntry,
} from '../config/projects';
import { STATUS_LABELS, type Locale } from '../data/copy';

export interface PortfolioChatContext {
  locale: Locale;
  profile: {
    nameBn: string;
    nameEn: string;
    headlineBn: string;
    headlineEn: string;
    hookBn: string;
    hookEn: string;
    email: string;
  };
  n8nConfig: N8nConfig;
  allProjects: ProjectEntry[];
}

export interface DetectedHubIntent {
  type: 'weather' | 'history' | 'image';
  query: string;
}

/**
 * Generates a complete, up-to-date Markdown/plain-text context snapshot of the
 * entire portfolio (including newly added local projects & live n8n endpoint)
 * so the backend Gemini model in `server.ts` knows EVERYTHING.
 */
export function buildFullPortfolioContextText(ctx: PortfolioChatContext): string {
  const hubUrl = buildHubUrl(ctx.n8nConfig.baseUrl, ctx.n8nConfig.webhookPath);
  const projectLines = ctx.allProjects.map((p, idx) => {
    const creds = p.requiredCredentials.length ? p.requiredCredentials.join(', ') : 'None';
    const extra = [
      p.githubUrl ? `GitHub: ${p.githubUrl}` : '',
      p.publicWebhookUrl ? `Webhook: ${p.publicWebhookUrl}` : '',
      p.httpMethod ? `Method: ${p.httpMethod}` : '',
      `Credentials (names only): ${creds}`,
      p.sampleRequest ? `Sample Request: ${JSON.stringify(p.sampleRequest)}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    return `${idx + 1}. **${p.title}** (${p.bengaliTitle}) [${p.status}, ${p.category}]: ${p.bengaliDescription || p.description} — ${extra}`;
  });

  const serviceLines = SERVICES_LIST.map(
    (s, idx) => `${idx + 1}. ${s.titleEn} (${s.titleBn}): ${s.descEn}`
  );

  const linkLines = MARKETPLACE_LINKS.map((l) => `- ${l.label}: ${l.url}`);

  const roadmapLines = ROADMAP_PHASES.map(
    (r) => `- ${r.phase} (${r.title} / ${r.bengaliTitle}) [${r.status}]: ${r.deliverable}`
  );

  const archLines = ARCHITECTURE_STEPS.map(
    (a) => `${a.number}. ${a.title}: ${a.detail}`
  );

  const securityLines = SECURITY_CHECKLIST.map((s) => `- ${s.label}`);

  return [
    `Brand: ${SITE_META.brandEn} (${SITE_META.brandBn}) v${SITE_META.version}`,
    `Repository: ${PROFILE_META.githubUrl}`,
    `Owner: ${ctx.profile.nameEn} (${ctx.profile.nameBn})`,
    `Designation: ${PROFILE_META.designationEn} | ${PROFILE_META.designationBn}`,
    `Headline: ${ctx.profile.headlineEn} | ${ctx.profile.headlineBn}`,
    `Bio/Hook: ${ctx.profile.hookEn} | ${ctx.profile.hookBn}`,
    `Motto: ${PROFILE_META.motto} | Signature Project: ${PROFILE_META.signatureProject}`,
    `Email: ${ctx.profile.email}`,
    `Focus Areas: ${PROFILE_META.focusAreasEn.join(', ')}`,
    `Skills/Stack: ${PROFILE_META.skills.join(', ')}`,
    `Live n8n Masterdar Hub URL: ${hubUrl}`,
    `Masterdar Hub Routes: GET ?type=weather&q=<city> (Open-Meteo), GET ?type=history&q=<question> (Gemini Historian Agent in Bengali max 150 words), GET ?type=image&q=<keyword> (Unsplash 6 photos).`,
    `Total Projects (${ctx.allProjects.length}):\n${projectLines.join('\n')}`,
    `Services:\n${serviceLines.join('\n')}`,
    `Marketplace & Social Links:\n${linkLines.join('\n')}`,
    `Architecture Steps:\n${archLines.join('\n')}`,
    `Roadmap:\n${roadmapLines.join('\n')}`,
    `Security Rules:\n${securityLines.join('\n')}`,
    `Easy Future Updates: Users can add a new project directly via the "Add Project" modal by pasting a GitHub link + n8n webhook link (or uploading an n8n JSON to auto-sanitize), then downloading portfolio_config.json or public/config.js. Also supports CLI: python3 manage_portfolio.py (commands: list, n8n, profile, add, sync, check).`,
  ].join('\n\n');
}

/**
 * Detects whether the user's chat message is a direct live query meant for the
 * Masterdar Hub n8n workflow (weather, history, or image search).
 */
export function detectHubIntent(rawMessage: string): DetectedHubIntent | null {
  const text = rawMessage.trim();
  const lower = text.toLowerCase();

  // Skip meta/how-to questions about architecture or n8n setup
  const isMetaQuestion =
    /কীভাবে|কিভাবে|how to|how does|setup|blueprint|workflow|webhook|api key|কোড|আর্কিটেকচার/i.test(
      text
    );
  if (isMetaQuestion) return null;

  // Weather intent (e.g., "ঢাকার আবহাওয়া কেমন?", "weather in Dhaka", "Kolkata weather")
  if (/আবহাওয়া|আবহাওয়া|তাপমাত্রা|weather|temperature|forecast/i.test(text)) {
    const cityMap: Array<[RegExp, string]> = [
      [/ঢাকা|dhaka/i, 'Dhaka'],
      [/চট্টগ্রাম|chattogram|chittagong/i, 'Chattogram'],
      [/কলকাতা|kolkata|calcutta/i, 'Kolkata'],
      [/সিলেট|sylhet/i, 'Sylhet'],
      [/রাজশাহী|rajshahi/i, 'Rajshahi'],
      [/খুলনা|khulna/i, 'Khulna'],
      [/বরিশাল|barishal|barisal/i, 'Barishal'],
      [/রংপুর|rangpur/i, 'Rangpur'],
      [/লন্ডন|london/i, 'London'],
      [/নিউইয়র্ক|নিউইয়র্ক|new york/i, 'New York'],
      [/দুবাই|dubai/i, 'Dubai'],
      [/টোকিও|tokyo/i, 'Tokyo'],
      [/দিল্লি|delhi/i, 'Delhi'],
      [/মুম্বাই|mumbai/i, 'Mumbai'],
    ];
    for (const [pattern, city] of cityMap) {
      if (pattern.test(text)) return { type: 'weather', query: city };
    }
    const enMatch = text.match(/(?:weather\s+(?:in|of|at|for)\s+)([a-zA-Z\s]{2,40})/i);
    if (enMatch?.[1]) return { type: 'weather', query: enMatch[1].trim() };
    const bnMatch = text.match(/([^\s?।]+?)(?:এর|র)?\s*(?:আবহাওয়া|আবহাওয়া|তাপমাত্রা)/);
    if (bnMatch?.[1] && bnMatch[1].length >= 2) {
      return { type: 'weather', query: bnMatch[1].trim() };
    }
    return null;
  }

  // Image search intent (e.g., "image of Dhaka sunset", "ছবি দেখাও Himalayas")
  const imgEn = text.match(/(?:show|find|search|give me)?\s*(?:images?|photos?|pictures?)\s+(?:of|for)\s+(.{2,80})/i);
  if (imgEn?.[1]) {
    return { type: 'image', query: imgEn[1].replace(/[?।!]+$/, '').trim() };
  }
  const imgBn = text.match(/(.{2,60}?)\s*(?:এর|র)?\s*(?:ছবি\s*(?:দাও|দেখাও|খুঁজো|খোঁজো|খুঁজে দাও))/);
  if (imgBn?.[1]) {
    return { type: 'image', query: imgBn[1].trim() };
  }

  // Explicit history intent
  if (
    /পলাশী|পলাশীর|ভাষা আন্দোলন|১৯৫২|মুক্তিযুদ্ধ|১৯৭১|সিপাহী বিদ্রোহ|ইতিহাস|মোগল|মুঘল|নবাব|সিন্ধু সভ্যতা|plassey|1952|1971|history of|who was|battle of|war of/i.test(
      lower
    ) &&
    !/ইতিহাস\s*(?:মডিউল|প্রজেক্ট|কার্ড|প্রজেক্টটি)/i.test(text)
  ) {
    return { type: 'history', query: text.slice(0, 200) };
  }

  return null;
}

interface KnowledgeEntry {
  keywords: string[];
  scoreWeight?: number;
  answer: (ctx: PortfolioChatContext) => string;
}

function normalize(str: string): string {
  return str.toLowerCase().replace(/[?।!,.:;"'()[\]{}]/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatProjectDetail(project: ProjectEntry, locale: Locale): string {
  const status = STATUS_LABELS[locale][project.status];
  const creds =
    project.requiredCredentials.length > 0
      ? project.requiredCredentials.join(', ')
      : locale === 'bn'
        ? 'কোনো আলাদা credential তালিকাভুক্ত নেই'
        : 'None listed';
  const lines =
    locale === 'bn'
      ? [
          `**${project.bengaliTitle}** (${project.title})`,
          `• অবস্থা: **${status}** · ক্যাটাগরি: ${project.categoryBn || project.category}`,
          `• বিবরণ: ${project.bengaliDescription || project.description}`,
          project.githubUrl ? `• GitHub: ${project.githubUrl}` : '',
          project.publicWebhookUrl
            ? `• Webhook (${project.httpMethod || 'GET'}): ${project.publicWebhookUrl}`
            : '',
          `• প্রয়োজনীয় Credentials (শুধু নাম): ${creds}`,
          project.hubType
            ? `• এটি **Live n8n Workflow Hub (#hub)**-এ সরাসরি চালু করা যায়!`
            : '',
        ]
      : [
          `**${project.title}** (${project.bengaliTitle})`,
          `• Status: **${status}** · Category: ${project.category}`,
          `• Summary: ${project.description}`,
          project.githubUrl ? `• GitHub: ${project.githubUrl}` : '',
          project.publicWebhookUrl
            ? `• Webhook (${project.httpMethod || 'GET'}): ${project.publicWebhookUrl}`
            : '',
          `• Required Credentials (names only): ${creds}`,
          project.hubType
            ? `• Try it live inside the **Live n8n Workflow Hub (#hub)** section.`
            : '',
        ];
  return lines.filter(Boolean).join('\n');
}

const STATIC_KNOWLEDGE: KnowledgeEntry[] = [
  {
    keywords: [
      'নমস্কার',
      'হ্যালো',
      'হাই',
      'সালাম',
      'hello',
      'hi',
      'hey',
      'good morning',
      'good evening',
    ],
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `নমস্কার! আমি **${ctx.profile.nameBn}**-এর বুদ্ধিমান পোর্টফোলিও সহকারী। আমার সম্পর্কে, প্রতিটি প্রজেক্ট (মোট ${ctx.allProjects.length}টি), **Masterdar Hub** n8n ওয়ার্ফ্লো, GitHub-এ নতুন প্রজেক্ট যোগ করার নিয়ম, অথবা সরাসরি আবহাওয়া ও ইতিহাস নিয়ে যা খুশি জিজ্ঞাসা করতে পারেন!`
        : `Hello! I am **${ctx.profile.nameEn}**'s portfolio assistant. Ask me anything about my background, all ${ctx.allProjects.length} projects, the **Masterdar Hub** n8n workflow, how to add new projects via GitHub + n8n links, services, or live weather/history queries!`,
  },
  {
    keywords: [
      'কে',
      'আপনি কে',
      'পরিচয়',
      'পরিচিতি',
      'সমীর',
      'মাস্টারদা',
      'মাস্টারদার',
      'সম্পর্কে',
      'who are you',
      'about',
      'owner',
      'sameer',
      'masterda',
      'bio',
      'profile',
      'teacher',
      'শিক্ষক',
    ],
    scoreWeight: 1.2,
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `আমি **${ctx.profile.nameBn}** (${ctx.profile.nameEn}) — ${PROFILE_META.designationBn}।\n\n• **লক্ষ্য ও মূলমন্ত্র:** ${PROFILE_META.motto}\n• **সিগনেচার প্রজেক্ট:** ${PROFILE_META.signatureProject}\n• **কাজের ক্ষেত্র:** ${PROFILE_META.focusAreasBn.join(', ')}\n• **ইমেইল:** ${ctx.profile.email}\n• **GitHub:** ${PROFILE_META.githubUrl}\n\n${ctx.profile.hookBn}`
        : `I am **${ctx.profile.nameEn}** (${ctx.profile.nameBn}) — ${PROFILE_META.designationEn}.\n\n• **Motto:** ${PROFILE_META.motto}\n• **Signature Mark:** ${PROFILE_META.signatureProject}\n• **Focus Areas:** ${PROFILE_META.focusAreasEn.join(', ')}\n• **Email:** ${ctx.profile.email}\n• **GitHub:** ${PROFILE_META.githubUrl}\n\n${ctx.profile.hookEn}`,
  },
  {
    keywords: [
      'প্রজেক্ট',
      'প্রকল্প',
      'মডিউল',
      'কী কী কাজ',
      'কি কি কাজ',
      'project',
      'projects',
      'portfolio',
      'module',
      'modules',
      'list',
      'তালিকা',
    ],
    answer: (ctx) => {
      const list = ctx.allProjects
        .map((p, idx) => {
          const st = STATUS_LABELS[ctx.locale][p.status];
          return ctx.locale === 'bn'
            ? `${idx + 1}. **${p.bengaliTitle}** (${p.title}) — [${st}]`
            : `${idx + 1}. **${p.title}** — [${st}]`;
        })
        .join('\n');
      return ctx.locale === 'bn'
        ? `**${SITE_META.brandBn}** পোর্টফোলিওতে বর্তমানে **${ctx.allProjects.length}টি** প্রজেক্ট রয়েছে:\n\n${list}\n\nযেকোনো নির্দিষ্ট প্রজেক্টের নাম লিখলে আমি তার বিস্তারিত তথ্য, GitHub লিংক ও n8n webhook বিবরণ দেখিয়ে দেবো!`
        : `**${SITE_META.brandEn}** currently includes **${ctx.allProjects.length}** projects:\n\n${list}\n\nAsk about any project by name to get its full details, GitHub link, and n8n webhook info!`;
    },
  },
  {
    keywords: [
      'নতুন প্রজেক্ট',
      'যোগ',
      'আপলোড',
      'add project',
      'upload',
      'how to add',
      'new project',
      'github link',
      'গিটহাব লিংক',
      'entry builder',
    ],
    scoreWeight: 1.5,
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `নতুন প্রজেক্ট যোগ করা এখন খুব সহজ! **৩টি ধাপে** সম্পন্ন করতে পারেন:\n\n1. উপরের **"প্রজেক্ট যোগ" (Add Project)** বাটনে ক্লিক করুন।\n2. **দ্রুত লিংক মোডে** আপনার **GitHub লিংক** এবং **n8n Webhook লিংক** পেস্ট করুন (অথবা n8n JSON ফাইল আপলোড করলে সেটি স্বয়ংক্রিয়ভাবে sanitize হয়ে যাবে)।\n3. **"পোর্টফোলিওতে যুক্ত করুন"** চাপলেই লাইভ কার্ড তৈরি হবে! স্থায়ীভাবে GitHub-এ সেভ করতে মডাল থেকে **`portfolio_config.json`** অথবা **`public/config.js`** ডাউনলোড করে কমিট করে দিন।\n\nএছাড়া Python দিয়েও করতে পারেন: \`python3 manage_portfolio.py add\``
        : `Adding a new project takes **3 simple steps**:\n\n1. Click **Add Project** in the top navigation bar.\n2. In **Quick Link Mode**, paste your **GitHub link** and **n8n Webhook URL** (or import an n8n workflow JSON to auto-sanitize credentials).\n3. Click **Add to Portfolio** to see it live immediately, then download **`portfolio_config.json`** or **`public/config.js`** and commit it to GitHub to make it permanent.\n\nYou can also use the CLI tool: \`python3 manage_portfolio.py add\``,
  },
  {
    keywords: [
      'সেবা',
      'সার্ভিস',
      'ভাড়া',
      'হায়ার',
      'কাজ',
      'অর্ডার',
      'service',
      'services',
      'hire',
      'freelance',
      'upwork',
      'fiverr',
      'linkedin',
    ],
    answer: (ctx) => {
      const items = SERVICES_LIST.map((s) =>
        ctx.locale === 'bn'
          ? `• **${s.titleBn}** — ${s.descBn}`
          : `• **${s.titleEn}** — ${s.descEn}`
      ).join('\n');
      const links = MARKETPLACE_LINKS.map((l) => `${l.label}: ${l.url}`).join('\n');
      return ctx.locale === 'bn'
        ? `আমি যেসব সেবা দিয়ে থাকি:\n\n${items}\n\n**সংযুক্ত হওয়ার মাধ্যম:**\n${links}\n• সরাসরি ইমেইল: **${ctx.profile.email}**`
        : `Here are the services I offer:\n\n${items}\n\n**Connect & Hire:**\n${links}\n• Direct email: **${ctx.profile.email}**`;
    },
  },
  {
    keywords: [
      'যোগাযোগ',
      'ইমেইল',
      'মেইল',
      'কন্টাক্ট',
      'contact',
      'email',
      'mail',
      'reach',
      'github',
      'গিটহাব',
    ],
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `**যোগাযোগের তথ্য:**\n• ইমেইল: **${ctx.profile.email}**\n• GitHub: ${PROFILE_META.githubUrl}\n• Upwork / Fiverr / LinkedIn লিংকগুলো ওয়েবসাইটের **Services & Contact** সেকশনে পাওয়া যাবে।`
        : `**Contact Information:**\n• Email: **${ctx.profile.email}**\n• GitHub: ${PROFILE_META.githubUrl}\n• Upwork, Fiverr, and LinkedIn links are available in the **Services & Contact** section.`,
  },
  {
    keywords: [
      'দক্ষতা',
      'স্কিল',
      'প্রযুক্তি',
      'টেক',
      'skill',
      'skills',
      'stack',
      'tech',
      'technology',
      'python',
      'পাইথন',
    ],
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `**প্রযুক্তিগত দক্ষতা ও ফোকাস:**\n• ${PROFILE_META.skills.join(' · ')}\n\n**কাজের ক্ষেত্র:** ${PROFILE_META.focusAreasBn.join(' · ')}\n\nএই পোর্টফোলিওটির কনফিগারেশন সহজে বদলানোর জন্য একটি zero-dependency Python CLI টুলও আছে: \`manage_portfolio.py\``
        : `**Core Skills & Stack:**\n• ${PROFILE_META.skills.join(' · ')}\n\n**Focus Areas:** ${PROFILE_META.focusAreasEn.join(' · ')}\n\nThe portfolio also includes a zero-dependency Python CLI tool: \`manage_portfolio.py\``,
  },
  {
    keywords: [
      'n8n',
      'ওয়ার্ফ্লো',
      'ওয়ার্কফ্লো',
      'ওয়েবহুক',
      'ওয়েবহুক',
      'workflow',
      'webhook',
      'hub',
      'হাব',
      'url',
      'লিংক পরিবর্তন',
      'change url',
      'cors',
    ],
    scoreWeight: 1.3,
    answer: (ctx) => {
      const hubUrl = buildHubUrl(ctx.n8nConfig.baseUrl, ctx.n8nConfig.webhookPath);
      return ctx.locale === 'bn'
        ? `**Masterdar Hub (একীভূত n8n ওয়ার্ফ্লো)**\n• বর্তমান Webhook URL: \`${hubUrl}\`\n• ৩টি রুট: \`GET ?type=weather&q=Dhaka\`, \`GET ?type=history&q=...\`, \`GET ?type=image&q=...\`\n\n**ভবিষ্যতে n8n সার্ভার বা URL বদলাতে চাইলে:**\n1. ওয়েবসাইটের **কাস্টমাইজ (Customize)** প্যানেল বা **Live Hub**-এর **"URL পরিবর্তন"** বাটনে নতুন লিংক দিন।\n2. স্থায়ী করতে **`public/config.js`**-এ শুধু \`N8N\` লাইনটি বদলান অথবা চালান: \`python3 manage_portfolio.py n8n\``
        : `**Masterdar Hub (Unified n8n Workflow)**\n• Active Webhook URL: \`${hubUrl}\`\n• 3 routes: \`GET ?type=weather&q=Dhaka\`, \`GET ?type=history&q=...\`, \`GET ?type=image&q=...\`\n\n**To change the n8n URL anytime:**\n1. Click **Change URL** inside the Live Hub or open **Customize**.\n2. To persist on GitHub Pages, edit just the \`N8N\` line in **`public/config.js`** or run \`python3 manage_portfolio.py n8n\`.`;
    },
  },
  {
    keywords: [
      'নিরাপত্তা',
      'সিকিউরিটি',
      'api key',
      'secret',
      'গোপন',
      'security',
      'safe',
      'sanitize',
      'credential',
    ],
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `**নিরাপত্তার মূল নিয়ম (Zero Browser Secrets):**\n• ব্রাউজার কোড, GitHub বা public JSON export-এ কোনো **API key, OAuth token বা password** রাখা হয় না।\n• সব গোপন credential শুধুমাত্র **n8n Credentials Vault**-এর ভেতরে থাকে।\n• পোর্টফোলিওতে n8n JSON আপলোড করলে আমাদের সিস্টেম স্বয়ংক্রিয়ভাবে ` +
          '`credentials` ID ও `pinData` মুছে ফেলে।\n• যাচাই করতে চালান: `python3 manage_portfolio.py check`'
        : `**Security Baseline (Zero Browser Secrets):**\n• Zero API keys, OAuth tokens, or passwords are stored in browser code or public GitHub exports.\n• All credentials stay strictly inside **n8n Credentials**.\n• Uploading an n8n JSON in the Add Project modal automatically strips credential IDs & \`pinData\`.\n• Verify anytime with: \`python3 manage_portfolio.py check\``,
  },
  {
    keywords: ['manage_portfolio', 'cli', 'command', 'কমান্ড', 'স্ক্রিপ্ট', 'script'],
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `**Python CLI টুল (\`manage_portfolio.py\`) কমান্ডসমূহ:**\n• \`python3 manage_portfolio.py list\` — সব প্রজেক্ট ও বর্তমান n8n URL দেখা\n• \`python3 manage_portfolio.py n8n\` — n8n Webhook URL পরিবর্তন ও sync\n• \`python3 manage_portfolio.py profile\` — নাম, শিরোনাম ও পরিচিতি এডিট\n• \`python3 manage_portfolio.py add\` — নতুন প্রজেক্ট ফোল্ডার, README ও blueprint তৈরি\n• \`python3 manage_portfolio.py sync\` — \`public/config.js\` আপডেট\n• \`python3 manage_portfolio.py check\` — কোনো secret ফাঁস হয়েছে কিনা পরীক্ষা`
        : `**Python CLI Tool (\`manage_portfolio.py\`) Commands:**\n• \`python3 manage_portfolio.py list\` — View profile, n8n URL & projects\n• \`python3 manage_portfolio.py n8n\` — Change n8n webhook URL & sync\n• \`python3 manage_portfolio.py profile\` — Edit identity, headline & bio\n• \`python3 manage_portfolio.py add\` — Scaffold a new project, README & blueprint\n• \`python3 manage_portfolio.py sync\` — Regenerate \`public/config.js\`\n• \`python3 manage_portfolio.py check\` — Scan files for accidental secrets`,
  },
  {
    keywords: ['রোডম্যাপ', 'পরিকল্পনা', 'ধাপ', 'roadmap', 'phase', 'plan', 'future', 'ভবিষ্যৎ'],
    answer: (ctx) => {
      const summary = ROADMAP_PHASES.map(
        (r) =>
          `• **${r.phase}** (${ctx.locale === 'bn' ? r.bengaliTitle : r.title}) — ${STATUS_LABELS[ctx.locale][r.status]}`
      ).join('\n');
      return ctx.locale === 'bn'
        ? `**বাস্তবায়ন রোডম্যাপ (${ROADMAP_PHASES.length}টি ধাপ):**\n\n${summary}`
        : `**Implementation Roadmap (${ROADMAP_PHASES.length} phases):**\n\n${summary}`;
    },
  },
  {
    keywords: ['থিম', 'রং', 'কালার', 'কাস্টমাইজ', 'theme', 'color', 'dark', 'light', 'customize', 'motion'],
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `উপরের **"কাস্টমাইজ" (Customize)** বাটনে ক্লিক করে আপনি লাইভ পরিবর্তন করতে পারবেন:\n• ৪টি থিম: **Navy & Gold**, **Emerald & Amber**, **Obsidian Cobalt**, **Ivory Light**\n• **Antigravity Floating Motion** (Smooth / Calm)\n• **n8n Hub Webhook URL**\n• ফ্রন্ট পেজের নাম, শিরোনাম, পরিচিতি ও ইমেইল!`
        : `Click **Customize** in the hero sub-bar to tweak everything live:\n• 4 themes: **Navy & Gold**, **Emerald & Amber**, **Obsidian Cobalt**, **Ivory Light**\n• **Antigravity Floating Motion** (Smooth / Calm)\n• **n8n Hub Webhook URL**\n• Your name, headline, bio, and contact email!`,
  },
  {
    keywords: ['ধন্যবাদ', 'thanks', 'thank you', 'দারুণ', 'অসাধারণ', 'nice', 'great', 'awesome'],
    answer: (ctx) =>
      ctx.locale === 'bn'
        ? `আপনাকেও অনেক ধন্যবাদ! **${SITE_META.brandBn}** বা আমার যেকোনো প্রজেক্ট নিয়ে আর কোনো প্রশ্ন থাকলে নির্দ্বিধায় লিখুন।`
        : `Thank you so much! Feel free to ask if you have any other questions about **${SITE_META.brandEn}** or my projects.`,
  },
];

/**
 * Generates an intelligent, context-aware answer directly in the browser.
 * Works 100% offline / on GitHub Pages without requiring `/api/chat` or an API key!
 */
export function generateLocalSmartReply(
  userMessage: string,
  ctx: PortfolioChatContext
): string {
  const q = normalize(userMessage);
  if (!q) {
    return ctx.locale === 'bn'
      ? 'অনুগ্রহ করে আপনার প্রশ্নটি লিখুন।'
      : 'Please type your question.';
  }

  // 1) Check if the user is asking about a specific project (including dynamically added ones!)
  let matchedProject: ProjectEntry | null = null;
  let bestProjScore = 0;

  for (const project of ctx.allProjects) {
    let score = 0;
    const candidates = [
      project.id,
      project.title,
      project.bengaliTitle,
      project.category,
      project.categoryBn || '',
      project.hubType || '',
    ]
      .map((s) => normalize(s))
      .filter((s) => s.length >= 2);

    for (const term of candidates) {
      if (q.includes(term)) score += 3;
      const parts = term.split(' ').filter((w) => w.length >= 3);
      for (const part of parts) {
        if (q.includes(part)) score += 1.5;
      }
    }

    if (project.id === 'weather-history' && /আবহাওয়া|আবহাওয়া|weather/.test(q)) score += 2.5;
    if (project.id === 'history-qa' && /ইতিহাস|history/.test(q)) score += 2.5;
    if (project.id === 'image-search' && /ছবি|image|unsplash|photo/.test(q)) score += 2.5;

    if (score > bestProjScore) {
      bestProjScore = score;
      matchedProject = project;
    }
  }

  if (matchedProject && bestProjScore >= 2) {
    return formatProjectDetail(matchedProject, ctx.locale);
  }

  // 2) Match against structured bilingual knowledge base
  let bestEntry: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of STATIC_KNOWLEDGE) {
    let score = 0;
    for (const kw of entry.keywords) {
      const nkw = normalize(kw);
      if (nkw && q.includes(nkw)) {
        score += nkw.length >= 5 ? 2 : 1.2;
      }
    }
    score *= entry.scoreWeight ?? 1;
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore > 0) {
    return bestEntry.answer(ctx);
  }

  // 3) Helpful intelligent fallback listing what the chatbot knows
  const projectNames = ctx.allProjects
    .map((p) => (ctx.locale === 'bn' ? p.bengaliTitle : p.title))
    .join(', ');

  return ctx.locale === 'bn'
    ? `আমি **${ctx.profile.nameBn}** এবং **${SITE_META.brandBn}** পোর্টফোলিও সম্পর্কে সব তথ্য জানি! আপনি আমাকে নিচের যেকোনো বিষয়ে প্রশ্ন করতে পারেন:\n\n• **আমার পরিচয় ও কাজ** ("আপনি কে?", "কী কী সেবা দেন?")\n• **প্রজেক্টসমূহ:** ${projectNames}\n• **নতুন প্রজেক্ট যোগ** ("GitHub ও n8n লিংক দিয়ে কীভাবে প্রজেক্ট যোগ করব?")\n• **n8n Hub ও URL পরিবর্তন** ("n8n URL কীভাবে বদলাবো?")\n• **Python CLI ও নিরাপত্তা** ("manage_portfolio.py কমান্ডগুলো কী?", "নিরাপত্তার নিয়ম কী?")\n• **সরাসরি প্রশ্ন:** "ঢাকার আবহাওয়া কেমন?" বা "পলাশীর যুদ্ধ কেন হয়েছিল?"`
    : `I know all about **${ctx.profile.nameEn}** and the **${SITE_META.brandEn}** portfolio! Try asking me about:\n\n• **Background & Services** ("Who are you?", "What services do you offer?")\n• **Projects:** ${projectNames}\n• **Adding New Projects** ("How do I add a project with GitHub & n8n links?")\n• **n8n Hub & URL updates** ("How do I change the n8n URL?")\n• **Python CLI & Security** ("What are the manage_portfolio.py commands?")\n• **Live Hub Queries:** "Weather in Dhaka" or "Why did the Battle of Plassey happen?"`;
}
