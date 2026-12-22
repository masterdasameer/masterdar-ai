# 🌍 Masterda AI — পৃথিবীর আবহাওয়া ও ইতিহাস

A lightweight, bilingual (Bangla + English) chatbot web app powered by **n8n automation**.
One webhook classifies the user's question and routes it to a **Weather Agent**
(Open-Meteo API) or a **History Agent** (Wikipedia API), then streams the answer
back into a Claude-style chat UI.

## ✨ Features
- 🌤️ Live weather by city (Bangla city names auto-translated: ঢাকা → Dhaka)
- 📜 History answers from Wikipedia
- 🧭 Intent router in n8n (Code node) — multi-agent workflow pattern
- 📱 Fully responsive, no heavy frameworks (< 50 KB total)
- 🔌 Demo mode until n8n is connected — page never looks broken

## 🛠️ Stack
`HTML5 · CSS3 · Vanilla JavaScript · n8n · Open-Meteo API · Wikipedia API · GitHub Pages`

## 🚀 Quick Start
1. Open `index.html` (or VS Code Live Server) — Demo Mode works instantly.
2. Create a free n8n instance → Import `n8n/masterda-router-workflow.json`
3. Activate the workflow, copy the Production Webhook URL into `config.js`
4. Push to GitHub → Settings → Pages → Live 🎉

Full step-by-step (Bangla): **[GUIDE-Bangla.md](GUIDE-Bangla.md)**

## 📡 API
`POST /webhook/masterda-chat`  →  `{ "message": "...", "sessionId": "..." }`
Response: `{ "reply": "...", "type": "weather" | "history" }`

---
*Portfolio project — AI Automation with Python & n8n · Multi-agent workflows*
