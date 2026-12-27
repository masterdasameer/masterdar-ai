import rawPortfolioConfig from '../../portfolio_config.json';
import {
  buildHubUrl,
  type N8nConfig,
  type ProjectEntry,
} from '../config/projects';

export interface ParsedGitHubUrl {
  isValid: boolean;
  owner: string;
  repo: string;
  subPath: string;
  slug: string;
  title: string;
  normalizedUrl: string;
}

export interface GitHubRepoMeta {
  name: string;
  description: string;
  htmlUrl: string;
  defaultBranch: string;
  language: string;
  topics: string[];
}

export interface SanitizedWorkflowResult {
  name: string;
  webhookPath: string;
  httpMethod: 'GET' | 'POST';
  requiredCredentials: string[];
  nodeCount: number;
  sanitizedJson: string;
  removedSecretsCount: number;
}

export interface HubQueryResult {
  ok: boolean;
  status: number | null;
  latencyMs: number;
  mode: 'direct' | 'proxy';
  data: Record<string, unknown>;
  error?: string;
}

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Parses a GitHub repository or subfolder URL such as:
 * - https://github.com/masterdasameer/masterdar-ai
 * - https://github.com/masterdasameer/masterdar-ai/tree/main/projects/weather-history
 */
export function parseGitHubUrl(raw: string): ParsedGitHubUrl | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (!parsed.hostname.endsWith('github.com')) return null;
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    let subPath = '';
    if (parts.length >= 4 && (parts[2] === 'tree' || parts[2] === 'blob')) {
      subPath = parts.slice(4).join('/');
    }
    const baseName = subPath ? subPath.split('/').pop() || repo : repo;
    const slug = slugifyId(baseName) || 'new-project';
    return {
      isValid: true,
      owner,
      repo,
      subPath,
      slug,
      title: humanizeSlug(baseName),
      normalizedUrl: trimmed,
    };
  } catch {
    return null;
  }
}

export async function fetchGitHubRepoMeta(
  owner: string,
  repo: string
): Promise<GitHubRepoMeta | null> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
      {
        headers: { Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!response.ok) return null;
    const data = (await response.json()) as Record<string, unknown>;
    return {
      name: String(data.name || repo),
      description: String(data.description || ''),
      htmlUrl: String(data.html_url || `https://github.com/${owner}/${repo}`),
      defaultBranch: String(data.default_branch || 'main'),
      language: String(data.language || ''),
      topics: Array.isArray(data.topics)
        ? data.topics.filter((t): t is string => typeof t === 'string')
        : [],
    };
  } catch {
    return null;
  }
}

/**
 * Parses and sanitizes an n8n workflow JSON export.
 * Removes credentials IDs, pinData, webhookId, and instanceId so no secrets leak into GitHub.
 */
export function sanitizeN8nWorkflowJson(rawText: string): SanitizedWorkflowResult {
  const parsed = JSON.parse(rawText) as Record<string, unknown>;
  const name = typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : 'n8n Workflow';
  const rawNodes = Array.isArray(parsed.nodes) ? parsed.nodes : [];
  const credentialSet = new Set<string>();
  let webhookPath = '';
  let httpMethod: 'GET' | 'POST' = 'GET';
  let removedSecretsCount = 0;

  if (parsed.pinData && Object.keys(parsed.pinData as object).length > 0) {
    removedSecretsCount += 1;
  }
  if (parsed.meta && typeof parsed.meta === 'object') {
    removedSecretsCount += 1;
  }

  const sanitizedNodes = rawNodes.map((nodeItem) => {
    const node = { ...(nodeItem as Record<string, unknown>) };
    const nodeType = String(node.type || '');
    const params = (node.parameters || {}) as Record<string, unknown>;

    if (nodeType.includes('webhook')) {
      if (typeof params.path === 'string' && params.path.trim()) {
        webhookPath = params.path.trim().replace(/^\/+/, '');
      }
      if (typeof params.httpMethod === 'string' && params.httpMethod.toUpperCase() === 'POST') {
        httpMethod = 'POST';
      }
    }

    if (node.credentials && typeof node.credentials === 'object') {
      const creds = node.credentials as Record<string, { name?: string }>;
      for (const [credType, credVal] of Object.entries(creds)) {
        credentialSet.add(credVal?.name ? `${credType} (${credVal.name})` : credType);
        removedSecretsCount += 1;
      }
      delete node.credentials;
    }

    if ('webhookId' in node) {
      delete node.webhookId;
    }

    return node;
  });

  const requiredCredentials = Array.from(credentialSet);
  const sanitizedObject = {
    name: `${name} (Sanitized Export)`,
    sanitized: true,
    requiredCredentials,
    webhookPath: webhookPath || slugifyId(name),
    httpMethod,
    nodes: sanitizedNodes,
    connections: parsed.connections || {},
    active: false,
    settings: { executionOrder: 'v1' },
  };

  return {
    name,
    webhookPath: webhookPath || slugifyId(name),
    httpMethod,
    requiredCredentials,
    nodeCount: sanitizedNodes.length,
    sanitizedJson: JSON.stringify(sanitizedObject, null, 2),
    removedSecretsCount,
  };
}

/**
 * Generates the updated `portfolio_config.json` string including any user-added projects.
 */
export function buildFullPortfolioConfig(
  projects: ProjectEntry[],
  n8nConfig: N8nConfig,
  profileOverrides: Record<string, string>
): string {
  const cleanProjects = projects.map(({ isLocalPreview: _omit, ...rest }) => rest);
  const updated = {
    ...rawPortfolioConfig,
    n8n: {
      baseUrl: n8nConfig.baseUrl.trim(),
      webhookPath: n8nConfig.webhookPath.trim(),
      timeoutMs: n8nConfig.timeoutMs,
    },
    profile: {
      ...rawPortfolioConfig.profile,
      ...profileOverrides,
    },
    projects: cleanProjects,
  };
  return JSON.stringify(updated, null, 2) + '\n';
}

/**
 * Generates the updated `public/config.js` string so GitHub Pages updates with zero rebuild!
 */
export function buildPublicConfigJs(
  projects: ProjectEntry[],
  n8nConfig: N8nConfig,
  profileOverrides: Record<string, string>
): string {
  const baseUrl = n8nConfig.baseUrl.trim().replace(/\/+$/, '') + '/';
  const fullUrl = buildHubUrl(baseUrl, n8nConfig.webhookPath);
  const payload = {
    WEBHOOK_URL: fullUrl,
    IMAGE_URL: fullUrl,
    TIMEOUT_MS: n8nConfig.timeoutMs,
    siteName: rawPortfolioConfig.site.brandEn,
    bengaliName: rawPortfolioConfig.site.brandBn,
    ownerName: profileOverrides.nameEn || rawPortfolioConfig.profile.nameEn,
    ownerNameBn: profileOverrides.nameBn || rawPortfolioConfig.profile.nameBn,
    email: profileOverrides.email || rawPortfolioConfig.profile.email,
    PROJECTS: projects.map((p) => ({
      id: p.id,
      title: p.title,
      bengaliTitle: p.bengaliTitle,
      text: p.bengaliDescription || p.description,
      category: p.category,
      status: p.status,
      githubUrl: p.githubUrl || '',
      publicWebhookUrl: p.publicWebhookUrl || '',
      link: p.path,
      workflowExportPath: p.workflowExportPath,
    })),
  };
  return (
    '// n8n server বদলালে শুধু N8N লাইনটি বদলান অথবা চালান: python3 manage_portfolio.py n8n\n' +
    `const N8N = ${JSON.stringify(baseUrl)};\n` +
    `window.APP_CONFIG = ${JSON.stringify(payload, null, 2)};\n`
  );
}

/**
 * Static-hosting-safe Masterdar Hub caller.
 * Uses the Express `/api/hub` proxy when running locally/on a Node server,
 * and falls back seamlessly to calling the public HTTPS n8n webhook directly
 * (essential for GitHub Pages / static hosting!).
 */
export async function executeHubQuery(options: {
  hubUrl: string;
  type: 'weather' | 'history' | 'image';
  query: string;
  isCustomEndpoint: boolean;
  timeoutMs?: number;
}): Promise<HubQueryResult> {
  const { hubUrl, type, query, isCustomEndpoint, timeoutMs = 45000 } = options;
  const started = performance.now();
  const isStaticHost =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('github.io') ||
      window.location.hostname.endsWith('netlify.app') ||
      window.location.hostname.endsWith('pages.dev'));

  const callDirect = async (): Promise<HubQueryResult> => {
    const target = new URL(hubUrl);
    target.searchParams.set('type', type);
    target.searchParams.set('q', query);
    const response = await fetch(target.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const elapsed = Math.round(performance.now() - started);
    const text = await response.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        status: response.status,
        latencyMs: elapsed,
        mode: 'direct',
        data: { raw: text },
        error: response.ok
          ? 'n8n থেকে সঠিক JSON পাওয়া যায়নি।'
          : `n8n webhook ত্রুটি (HTTP ${response.status})।`,
      };
    }
    return {
      ok: response.ok,
      status: response.status,
      latencyMs: elapsed,
      mode: 'direct',
      data: parsed,
      error: response.ok
        ? undefined
        : typeof parsed.reply === 'string'
          ? parsed.reply
          : `HTTP ${response.status}`,
    };
  };

  if (isStaticHost) {
    return callDirect();
  }

  // Try Express proxy first; if unavailable (404 / static preview), fall back to direct fetch
  try {
    const proxyUrl = `/api/hub?type=${encodeURIComponent(type)}&q=${encodeURIComponent(query)}`;
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (isCustomEndpoint && hubUrl) {
      headers['x-hub-url'] = hubUrl;
    }
    const response = await fetch(proxyUrl, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (response.status === 404 || response.status === 405) {
      return await callDirect();
    }

    const elapsed = Math.round(performance.now() - started);
    const data = (await response.json()) as Record<string, unknown>;
    return {
      ok: response.ok,
      status: response.status,
      latencyMs: elapsed,
      mode: 'proxy',
      data,
      error: response.ok
        ? undefined
        : typeof data.reply === 'string'
          ? data.reply
          : `HTTP ${response.status}`,
    };
  } catch {
    return callDirect();
  }
}
