import readmeRaw from '../../README.md?raw';
import proposalRaw from '../../docs/project-proposal.md?raw';
import portfolioConfigRaw from '../../portfolio_config.json?raw';
import managePyRaw from '../../manage_portfolio.py?raw';
import publicConfigRaw from '../../public/config.js?raw';
import weatherReadmeRaw from '../../projects/weather-history/README.md?raw';
import imageReadmeRaw from '../../projects/image-search/README.md?raw';
import masterdarHubWorkflowRaw from '../../workflows/masterdar-hub.json?raw';
import weatherWorkflowRaw from '../../workflows/weather-history.json?raw';
import imageWorkflowRaw from '../../workflows/image-search.json?raw';

export interface RepoFileEntry {
  path: string;
  folder: string;
  fileName: string;
  language: 'markdown' | 'json' | 'javascript' | 'python';
  description: string;
  bengaliDescription: string;
  content: string;
}

export const REPO_FILES: RepoFileEntry[] = [
  {
    path: 'workflows/masterdar-hub.json',
    folder: 'workflows/',
    fileName: 'masterdar-hub.json',
    language: 'json',
    description: 'Sanitized unified Masterdar Hub workflow (weather, history, image search).',
    bengaliDescription: 'Weather, History ও Image Search-এর একীভূত sanitized Masterdar Hub ওয়ার্ফ্লো।',
    content: masterdarHubWorkflowRaw,
  },
  {
    path: 'portfolio_config.json',
    folder: '/',
    fileName: 'portfolio_config.json',
    language: 'json',
    description: 'Central JSON file for your profile, hook, email, and projects.',
    bengaliDescription: 'আপনার নাম, পরিচয়, হুক, ইমেইল ও প্রজেক্ট তালিকার কেন্দ্রীয় JSON ফাইল।',
    content: portfolioConfigRaw,
  },
  {
    path: 'manage_portfolio.py',
    folder: '/',
    fileName: 'manage_portfolio.py',
    language: 'python',
    description: 'Zero-dependency Python 3 CLI to update profile, add projects, sync, and scan secrets.',
    bengaliDescription: 'Python দিয়ে প্রোফাইল এডিট, নতুন প্রজেক্ট যোগ, sync ও secret স্ক্যান করার CLI স্ক্রিপ্ট।',
    content: managePyRaw,
  },
  {
    path: 'README.md',
    folder: '/',
    fileName: 'README.md',
    language: 'markdown',
    description: 'Quick-start guide, adding modules, safe n8n import steps, and deployment.',
    bengaliDescription: 'দ্রুত শুরু, নতুন মডিউল যোগ, নিরাপদ n8n import ও deployment নির্দেশিকা।',
    content: readmeRaw,
  },
  {
    path: 'docs/project-proposal.md',
    folder: 'docs/',
    fileName: 'project-proposal.md',
    language: 'markdown',
    description: 'Full Version 1.0 project proposal and implementation plan (23 December 2026).',
    bengaliDescription: 'সম্পূর্ণ Version 1.0 প্রজেক্ট প্রস্তাবনা ও বাস্তবায়ন পরিকল্পনা।',
    content: proposalRaw,
  },
  {
    path: 'public/config.js',
    folder: 'public/',
    fileName: 'config.js',
    language: 'javascript',
    description: 'Static public configuration blueprint synced by Python.',
    bengaliDescription: 'Python দিয়ে sync করা static public configuration রেফারেন্স ফাইল।',
    content: publicConfigRaw,
  },
  {
    path: 'projects/weather-history/README.md',
    folder: 'projects/weather-history/',
    fileName: 'README.md',
    language: 'markdown',
    description: 'Module notes, credential names, and webhook JSON contract.',
    bengaliDescription: 'Weather & History মডিউলের নোট ও webhook contract।',
    content: weatherReadmeRaw,
  },
  {
    path: 'projects/image-search/README.md',
    folder: 'projects/image-search/',
    fileName: 'README.md',
    language: 'markdown',
    description: 'Module notes, credential names, and webhook JSON contract.',
    bengaliDescription: 'Image Search মডিউলের নোট ও webhook contract।',
    content: imageReadmeRaw,
  },
  {
    path: 'workflows/weather-history.json',
    folder: 'workflows/',
    fileName: 'weather-history.json',
    language: 'json',
    description: 'Sanitized n8n blueprint export for Weather & History.',
    bengaliDescription: 'Weather & History-এর sanitized n8n workflow blueprint।',
    content: weatherWorkflowRaw,
  },
  {
    path: 'workflows/image-search.json',
    folder: 'workflows/',
    fileName: 'image-search.json',
    language: 'json',
    description: 'Sanitized n8n blueprint export for Image Search.',
    bengaliDescription: 'Image Search-এর sanitized n8n workflow blueprint।',
    content: imageWorkflowRaw,
  },
];

export function getRepoFile(path: string): RepoFileEntry | undefined {
  return REPO_FILES.find((entry) => entry.path === path);
}

export function triggerFileDownload(
  fileName: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8'
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
