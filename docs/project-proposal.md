# MASTERDAR AI — Project Proposal & Implementation Plan

**একটি একীভূত AI Automation & Learning Portfolio**  
**Version:** 1.0 | **Date:** 23 December 2026  
**Prepared for:** Masterdar AI Portfolio Project

---

## Document Control

| Field | Detail |
| --- | --- |
| **Project Name** | মাস্টারদার AI (`masterdar-ai`) |
| **Document Type** | Professional Project Proposal |
| **Version / Date** | 1.0 / 23 December 2026 |
| **Current Stage** | Proposal approved in principle; assignment submission marked complete |
| **Primary Platform** | GitHub repository + static website hosting |
| **Automation Platform** | n8n workflows, imported from saved JSON exports |
| **Initial Build Stack** | HTML, CSS, JavaScript, n8n |
| **Future Extensions** | Python, APIs, AI agents, alternative hosting/runtime |

---

## 1. Executive Summary

মাস্টারদার AI হলো একটি কেন্দ্রীয়, ধাপে ধাপে সম্প্রসারণযোগ্য ওয়েব-ভিত্তিক portfolio project। প্রতিটি course module বা homework-এর জন্য আলাদা ওয়েবসাইট তৈরি না করে, একই `masterdar-ai` website-এর homepage-এ প্রতিটি কাজকে স্বতন্ত্র project block/card হিসেবে উপস্থাপন করা হবে। নতুন homework যুক্ত হলে নতুন project entry যোগ হবে; প্রয়োজনীয় project files ও n8n workflow আলাদা folder-এ সংরক্ষিত থাকবে।

এই পদ্ধতির মূল সুবিধা হলো একটি ধারাবাহিক portfolio, এক জায়গায় project discovery, reusable configuration এবং ভবিষ্যতে hosting বা automation backend পরিবর্তনের তুলনামূলক সহজতা।

## 2. Background & Problem Statement

AI Automation শেখার পথে বিভিন্ন module-এ একাধিক homework ও practical workflow তৈরি হবে। প্রতিটি assignment-এর জন্য আলাদা project/site করলে repository, deployment link, maintenance এবং portfolio presentation বিচ্ছিন্ন হয়ে যেতে পারে।

প্রস্তাবিত সমাধান হলো একটি unified portfolio shell: `masterdar-ai`। Homepage হবে project directory; প্রতিটি block থেকে সংশ্লিষ্ট demo বা project page খোলা যাবে। Workflow JSON হবে version-controlled backup/export artifact, তবে secret বা credential ছাড়া।

## 3. Project Vision & Objectives

- একটি public-facing portfolio link-এর মাধ্যমে সব homework ও practical project দেখানো।
- নতুন homework যুক্ত করার প্রক্রিয়াকে repeatable ও beginner-friendly করা।
- প্রতিটি project-এর UI, documentation, demo link এবং workflow export গুছিয়ে রাখা।
- n8n workflow JSON export/import ব্যবহার করে automation পুনরুদ্ধার ও স্থানান্তরযোগ্য রাখা।
- Configuration এক জায়গায় রেখে server/webhook URL পরিবর্তনের কাজ সহজ করা।
- পরবর্তী ধাপে Python, API integration এবং custom AI agent যুক্ত করার সুযোগ রাখা।
- শেখার অগ্রগতি ও বাস্তব দক্ষতার প্রমাণ হিসেবে নিয়োগদাতা বা freelance client-কে portfolio দেখানো।

## 4. Scope

### 4.1 Version 1 — Included
- Responsive, mobile-first homepage for Masterdar AI.
- Project cards/blocks arranged in a clear grid.
- Initial project entries: Weather-History and Image Search.
- A central config file (`config.js` / `src/config/projects.ts`) for project metadata and public endpoint values where appropriate.
- Separate folders for individual project assets/pages and documentation.
- A `workflows/` folder for sanitized n8n JSON exports.
- GitHub-based source control and static hosting deployment.
- Basic project status labels: Planned, In Progress, Completed.

### 4.2 Not Included in Version 1
- A custom backend replacing n8n.
- Python-based services or database-backed user accounts.
- A full learning management system or homework submission portal.
- Storing API keys, passwords, OAuth tokens, or other secrets in browser-side JavaScript or GitHub.

## 5. Proposed Information Architecture

```text
masterdar-ai/
├── index.html
├── assets/
│   ├── css/style.css
│   ├── js/config.js
│   ├── js/app.js
│   └── images/
├── projects/
│   ├── weather-history/README.md
│   └── image-search/README.md
├── workflows/
│   ├── weather-history.json
│   └── image-search.json
├── docs/project-proposal.md
└── README.md
```

**Note:** নিরাপত্তার কারণে public frontend-এ শুধু public endpoint বা non-secret settings রাখা যাবে। API key, private token বা credential কখনো config file, HTML, browser JavaScript বা public repository-তে রাখা যাবে না।

## 6. High-Level Architecture

1. Visitor opens the Masterdar AI homepage hosted as a static website.
2. Homepage reads the project catalogue from central configuration and renders project cards.
3. A visitor opens a project view or demo from the relevant card.
4. Where a project needs automation, the browser sends the required request to that project's public n8n webhook endpoint.
5. n8n executes the workflow and returns a response to the project UI.
6. Workflow exports are stored in the repository only after checking that credentials and sensitive values are absent.

## 7. n8n Workflow Migration & Versioning

1. পুরোনো instance থেকে workflow JSON export করা।
2. Export file-এ API keys, tokens, passwords, personal data বা credential values আছে কি না পরীক্ষা করা; থাকলে remove/replace করা।
3. নতুন n8n instance-এ workflow import করা।
4. নতুন instance-এ প্রয়োজনীয় credentials নিরাপদে পুনরায় তৈরি/সংযুক্ত করা।
5. Webhook path, environment variables, callback URLs এবং external service settings যাচাই করা।
6. Test execution করে success, error handling ও response format যাচাই করা।
7. Production webhook URL/activation/publishing state নিশ্চিত করা।
8. শেষে sanitized JSON export repository-তে commit করা এবং README-তে import/configuration notes লেখা।

## 8. Security, Privacy & Reliability

- Never commit API keys, bearer tokens, OAuth secrets, passwords, or private webhook credentials.
- Use n8n Credentials or an appropriate secret manager for sensitive values.
- If a secret was ever committed, rotate/revoke the exposed secret and clean repository history.
- Do not expose administrative n8n URLs or editor access publicly.
- Validate incoming webhook data; apply rate limits or authentication where appropriate.
- Use HTTPS for the website and API endpoints.
- Keep backups of workflow JSON and project documentation; periodically test restoration.

## 9. Development Roadmap

| Phase | Deliverable |
| --- | --- |
| Phase 0 — Proposal & Planning | Finalise goals, scope, structure, and security rules. |
| Phase 1 — Repository Foundation | Repository, folders, README, homepage skeleton, styles, config, and card renderer. |
| Phase 2 — Homepage UI | Mobile-first header, intro section, project grid, responsive cards, and status display. |
| Phase 3 — First Project Blocks | Weather-History & Image Search cards with routing/detail previews. |
| Phase 4 — n8n Integration | Webhook request/response, CORS, error handling, and user feedback verification. |
| Phase 5 — Workflow Migration | Sanitized JSON import, credential reconfiguration, testing, and activation. |
| Phase 6 — Deployment | GitHub-linked hosting, live URL, mobile/desktop smoke test, and README update. |
| Phase 7 — Continuous Portfolio Growth | Add each new homework with its own folder, config entry, docs, and sanitized export. |
| Future — Version 2+ | Python backend, database, custom agent orchestration, or n8n alternatives as needed. |

## 10. Working Principles

- Build small, test often, commit meaningful changes.
- Explain each step in beginner-friendly Bengali; keep code, commands, and technical identifiers in English.
- Do not move to the next implementation step until the current step is tested and understood.
- Portfolio presentation must support learning—not replace the learning itself.
