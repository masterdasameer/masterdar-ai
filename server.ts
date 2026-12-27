import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface PortfolioConfigShape {
  n8n?: {
    baseUrl?: string;
    webhookPath?: string;
    timeoutMs?: number;
  };
  profile?: {
    nameEn?: string;
    nameBn?: string;
    designationEn?: string;
    hookEn?: string;
    email?: string;
    focusAreasEn?: string[];
  };
  projects?: Array<{
    title?: string;
    bengaliTitle?: string;
    status?: string;
    description?: string;
  }>;
}

function readPortfolioConfig(): PortfolioConfigShape {
  try {
    const configPath = path.resolve(__dirname, 'portfolio_config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as PortfolioConfigShape;
    }
  } catch {
    // ignore parse failure
  }
  return {};
}

function resolveDefaultHubUrl(cfg: PortfolioConfigShape): { url: string; timeoutMs: number } {
  const baseRaw =
    process.env.N8N_HUB_BASE_URL ||
    cfg.n8n?.baseUrl ||
    'https://chinno-pothik.app.n8n.cloud/webhook/';
  const base = baseRaw.endsWith('/') ? baseRaw : `${baseRaw}/`;
  const webhookPath = (process.env.N8N_HUB_PATH || cfg.n8n?.webhookPath || 'masterdar').replace(
    /^\/+/,
    ''
  );
  const timeoutMs = Math.max(5000, Math.min(120000, Number(cfg.n8n?.timeoutMs) || 90000));
  return { url: `${base}${webhookPath}`, timeoutMs };
}

function isSafePublicHttpsUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '0.0.0.0' ||
      host === '[::1]'
    ) {
      return null;
    }
    const ipType = net.isIP(host);
    if (ipType === 4) {
      const octets = host.split('.').map(Number);
      if (
        octets[0] === 10 ||
        octets[0] === 127 ||
        (octets[0] === 169 && octets[1] === 254) ||
        (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
        (octets[0] === 192 && octets[1] === 168)
      ) {
        return null;
      }
    }
    if (ipType === 6) return null;
    return parsed;
  } catch {
    return null;
  }
}

function buildSystemInstruction(locale: 'bn' | 'en', extraContext?: string): string {
  const cfg = readPortfolioConfig();
  let profileSummary =
    'Masterda Sameer (সমীরন গোস্বামী) — Teacher, Developer, AI Automation & n8n Workflow Builder, Data Science (In Progress).';
  let projectSummary = 'Weather, History Q&A, Image Search (powered by Masterdar Hub n8n workflow).';
  let contactEmail = 'master.sameer.py@gmail.com';
  let focusSummary =
    'Python & AI, n8n Workflows, Machine Learning, Data Science, Bangladesh Education, Technology for Better Life.';

  if (cfg.profile) {
    profileSummary = `${cfg.profile.nameEn || 'Masterda Sameer'} (${cfg.profile.nameBn || 'সমীরন গোস্বামী'}) — ${cfg.profile.designationEn || ''}. ${cfg.profile.hookEn || ''}`;
    if (cfg.profile.email) contactEmail = cfg.profile.email;
    if (Array.isArray(cfg.profile.focusAreasEn) && cfg.profile.focusAreasEn.length > 0) {
      focusSummary = cfg.profile.focusAreasEn.join(', ');
    }
  }
  if (Array.isArray(cfg.projects) && cfg.projects.length > 0) {
    projectSummary = cfg.projects
      .map((p) => `${p.title} (${p.bengaliTitle || ''}) [${p.status}]: ${p.description}`)
      .join('\n- ');
  }

  const languageRule =
    locale === 'bn'
      ? 'Respond primarily in natural, warm, beginner-friendly Bengali (বাংলা). Keep technical terms, code, commands, and file paths in English.'
      : 'Respond primarily in clear, warm, concise English while naturally understanding Bengali questions.';

  const parts = [
    'You are the intelligent portfolio assistant for Masterdar AI (মাস্টারদার AI), representing Masterda Sameer (সমীরন গোস্বামী).',
    `Profile: ${profileSummary}`,
    `Motto: Dream · Learn · Achieve. Signature project mark: Project Volcano — Build · Automate · Innovate.`,
    `Focus areas: ${focusSummary}`,
    `Architecture: Single unified n8n workflow called Masterdar Hub (GET ?type=weather|history|image&q=...). Changing the n8n URL updates just one line in portfolio_config.json, public/config.js, or via the UI Customizer.`,
    `Portfolio projects:\n- ${projectSummary}`,
    `Easy future updates: Add new projects by pasting a GitHub link + n8n webhook link (or importing an n8n JSON to auto-sanitize) inside the Add Project modal, then download portfolio_config.json or public/config.js.`,
    `Easy Python customization tool: manage_portfolio.py (commands: list, n8n, profile, add, sync, check) paired with portfolio_config.json.`,
    `Contact email: ${contactEmail}`,
    'Security principles: Never ask for or share API keys, passwords, tokens, or secrets. Keep secrets inside n8n Credentials.',
    'Honesty rule: Answer strictly using the portfolio context below for facts about Masterda Sameer and his projects; if something is not listed, politely say you do not have that specific detail and offer to connect via email.',
    languageRule,
    'Keep answers practical, concise (under 180 words unless asked for more detail), and genuinely helpful.',
  ];

  if (extraContext && extraContext.trim()) {
    parts.push(`\n--- LIVE PORTFOLIO CONTEXT (ALWAYS UP TO DATE) ---\n${extraContext.trim().slice(0, 8000)}`);
  }

  return parts.join('\n');
}

const app = express();
app.use(express.json({ limit: '1mb' }));

/**
 * GET /api/hub?type=weather|history|image&q=...
 * Server-side proxy matching the exact Masterdar Hub n8n workflow contract.
 * Optional header `x-hub-url` lets the user test/switch to a new public HTTPS n8n webhook URL
 * without editing server code (strictly validated against private/non-HTTPS hosts).
 */
app.get('/api/hub', async (req: Request, res: Response) => {
  const type = String(req.query.type ?? '').trim().toLowerCase();
  const q = String(req.query.q ?? '').trim();
  const allowedTypes = new Set(['weather', 'history', 'image']);

  if (!allowedTypes.has(type)) {
    res.status(400).json({ reply: 'type হবে weather, history অথবা image' });
    return;
  }
  if (!q) {
    res.status(400).json({ reply: 'q ফাঁকা রাখা যাবে না' });
    return;
  }
  if (q.length > 200) {
    res.status(400).json({ reply: 'প্রশ্ন ২০০ অক্ষরের মধ্যে লিখুন' });
    return;
  }

  const cfg = readPortfolioConfig();
  const defaults = resolveDefaultHubUrl(cfg);
  const overrideRaw = String(req.headers['x-hub-url'] ?? '').trim();

  let targetUrl: URL | null;
  if (overrideRaw) {
    targetUrl = isSafePublicHttpsUrl(overrideRaw);
    if (!targetUrl) {
      res.status(400).json({
        reply: 'বৈধ public https:// n8n webhook URL ব্যবহার করুন।',
      });
      return;
    }
  } else {
    targetUrl = isSafePublicHttpsUrl(defaults.url);
    if (!targetUrl) {
      res.status(500).json({
        reply: 'সার্ভারের n8n Hub URL কনফিগারেশন সঠিক নয়।',
      });
      return;
    }
  }

  targetUrl.searchParams.set('type', type);
  targetUrl.searchParams.set('q', q);

  try {
    const upstream = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(defaults.timeoutMs),
    });

    const rawText = await upstream.text();
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      res.status(502).json({
        reply:
          upstream.ok
            ? 'n8n থেকে সঠিক JSON পাওয়া যায়নি।'
            : `n8n webhook থেকে ত্রুটি পাওয়া গেছে (HTTP ${upstream.status})।`,
        endpoint: `${targetUrl.origin}${targetUrl.pathname}`,
      });
      return;
    }

    if (!upstream.ok) {
      res.status(upstream.status).json({
        reply:
          typeof parsed.reply === 'string'
            ? parsed.reply
            : `n8n webhook থেকে ত্রুটি পাওয়া গেছে (HTTP ${upstream.status})।`,
        endpoint: `${targetUrl.origin}${targetUrl.pathname}`,
      });
      return;
    }

    res.json({
      ...parsed,
      endpoint: `${targetUrl.origin}${targetUrl.pathname}`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    res.status(502).json({
      reply: `n8n Hub-এর সাথে সংযোগ করা যায়নি (${message})। লিংক পরিবর্তন হলে কাস্টমাইজ প্যানেল থেকে নতুন URL সেট করুন।`,
      endpoint: `${targetUrl.origin}${targetUrl.pathname}`,
    });
  }
});

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.',
      });
      return;
    }

    const body = req.body as {
      messages?: ChatMessage[];
      locale?: string;
      portfolioContext?: string;
    };

    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    const locale: 'bn' | 'en' = body?.locale === 'en' ? 'en' : 'bn';
    const extraContext =
      typeof body?.portfolioContext === 'string' ? body.portfolioContext : undefined;

    const sanitized = rawMessages
      .filter(
        (m): m is ChatMessage =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .slice(-12);

    if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please send a valid user message.' });
      return;
    }

    const inputSteps = sanitized.map((msg) => ({
      type: msg.role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text: msg.content.trim().slice(0, 2000) }],
    }));

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputSteps,
      system_instruction: buildSystemInstruction(locale, extraContext),
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'No text response returned from the model.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const status =
      typeof (err as { status?: number })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message =
      err instanceof Error ? err.message : 'Unable to complete chat request.';

    if (status === 400 || status === 403) {
      res.status(status).json({
        error: `${message} Please check your API key in Settings > Secrets.`,
      });
      return;
    }
    if (status === 429) {
      res.status(429).json({
        error: 'Rate limit or quota reached. Please try again in a moment.',
      });
      return;
    }
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Masterdar AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
