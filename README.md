# Masterdar AI (মাস্টারদার AI)

A unified AI Automation & Learning Portfolio designed to showcase course modules, practical projects, sanitized n8n workflow blueprints, and documentation inside one maintainable web shell.

- **Document Version:** 1.0 (23 December 2026)
- **Primary Platform:** GitHub repository + static website hosting
- **Automation Platform:** n8n workflows imported from sanitized JSON exports
- **Security Baseline:** Zero API keys, OAuth tokens, passwords, or private credentials in browser code or public exports

---

## Repository Structure

```text
masterdar-ai/
├── index.html                        # Entry point (React + Vite portfolio shell)
├── public/
│   └── config.js                     # Public static configuration blueprint (non-secret)
├── src/
│   ├── config/
│   │   └── projects.ts               # Central project catalogue & metadata
│   ├── data/
│   │   └── repositoryDocs.ts         # Synchronized docs & blueprint viewer data
│   ├── components/                   # Modular UI components
│   ├── App.tsx                       # Main portfolio layout
│   └── index.css                     # Design tokens & Tailwind v4 setup
├── projects/
│   ├── weather-history/
│   │   └── README.md                 # Module documentation & webhook contract
│   └── image-search/
│       └── README.md                 # Module documentation & webhook contract
├── workflows/
│   ├── weather-history.json          # Sanitized n8n workflow export (no secrets)
│   └── image-search.json             # Sanitized n8n workflow export (no secrets)
├── docs/
│   └── project-proposal.md           # Full Project Proposal (Version 1.0)
└── README.md
```

---

## How to Run Locally

```bash
npm install
npm run dev
```

To build for static production hosting:

```bash
npm run build
```

---

## How to Add a New Project

1. Create a folder under `projects/<project-id>/` with a `README.md` explaining the module purpose, inputs, outputs, and test steps.
2. Add your sanitized n8n export under `workflows/<project-id>.json` after confirming zero secrets or credentials are included.
3. Add a single entry to `src/config/projects.ts` (and mirror it in `public/config.js` if keeping the standalone static reference updated):

```ts
{
  id: 'your-module-id',
  title: 'Module Title',
  bengaliTitle: 'মডিউলের নাম',
  description: 'Short plain-language explanation of what this workflow accomplishes.',
  category: 'Automation',
  status: 'planned',
  path: './projects/your-module-id/',
  publicWebhookUrl: '',
  workflowExportPath: './workflows/your-module-id.json',
  requiredCredentials: ['Credential Name Only'],
}
```

You can also use the **Add Project** builder directly inside the live portfolio UI to generate and copy the formatted entry.

---

## How to Import an n8n Workflow Safely

1. Open your n8n instance and choose **Workflows → Import from File**.
2. Select a sanitized JSON file from `workflows/` (for example, `workflows/weather-history.json`).
3. Create and attach the required credentials inside n8n's **Credentials** vault. Never store credential values inside JSON exports.
4. Review the webhook path, CORS settings, and external API configuration.
5. Run a manual test execution and verify both success and error response formats.
6. Activate/publish the workflow and configure only its **public HTTPS webhook URL** if safe for browser access.

---

## Security Rules

- Never commit API keys, bearer tokens, OAuth secrets, passwords, or private webhook URLs.
- Keep all sensitive values inside **n8n Credentials** or a server-side secret manager.
- If a secret is ever committed, rotate/revoke it immediately and clean repository history.
- Do not expose n8n admin or editor URLs publicly.
- Always use HTTPS and apply validation/rate limits on public webhook endpoints.

---

## Deployment Approach

1. Test changes locally and inspect `git status`.
2. Commit and push verified changes to the `main` branch on GitHub.
3. Connect the repository to your chosen static hosting provider (review free-tier limits and terms first).
4. Run a smoke test on desktop and mobile against the live HTTPS URL.
