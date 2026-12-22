# মাস্টারদার AI — সম্পূর্ণ বাংলা গাইড 🇧🇩
### HTML/CSS/JavaScript + Python ধারণা + n8n Automation | VS Code → GitHub → Live

> এই গাইডটা আপনার ট্রেইনারের ক্লাস নোট। ধাপে ধাপে করলে এক দিনেই Live হয়ে যাবে।

---

## 0. প্রথমে থিওরি — বড় আইডিয়াটা বুঝুন 🧠

আপনার চাহিদা ছিল দুটো আলাদা homework (Weather Reporter + Historian) একটা ওয়েবপেজে।

**সেরা সমাধান (যা এই প্রজেক্টে করা হয়েছে):**
একটা **Master Router Workflow** — একটাই Webhook, ভেতরে সিদ্ধান্ত নেওয়া হয় প্রশ্ন আবহাওয়ার নাকি ইতিহাসের, তারপর দুই Specialist-এর একজনের কাছে পাঠানো হয়।

```
        ┌──────────────────── আপনার ওয়েবপেজ (GitHub Pages) ───────────────────┐
        │  "ঢাকার আবহাওয়া কেমন?"  ──POST──►  n8n Webhook (/masterda-chat)     │
        └──────────────────────────────────────┬───────────────────────────────┘
                                               ▼
                                   ┌───────────────────────┐
                                   │  ① Classifier (Code)  │  ← প্রশ্ন পড়ে সিদ্ধান্ত
                                   │  weather নাকি history? │
                                   └───────┬───────────────┘
                            weather ◄──────┴──────► history
                               ▼                        ▼
                  ┌────────────────────┐   ┌────────────────────┐
                  │ 🌤️ Weather Agent  │   │ 📜 History Agent   │
                  │ Geocoding API      │   │ Wikipedia Search   │
                  │ → Forecast API     │   │ → Wikipedia Extract│
                  │ (Open-Meteo, ফ্রি) │   │ (Wikipedia, ফ্রি)    │
                  └─────────┬──────────┘   └─────────┬──────────┘
                            └───────────┬────────────┘
                                        ▼  Respond to Webhook
                              ওয়েবপেজে চ্যাট-বাবলে উত্তর ✅
```

**কেন দুটো আলাদা Workflow নয়, একটা Router?**
৩ কারণ: (১) ফ্রন্টএন্ডে একটাই URL রাখতে হয় — সহজ, (২) পোর্টফোলিওতে "Multi-Agent / Multi-Workflow Routing" দেখানো যায় — এটা ক্লায়েন্টের কাছে বেশি দামি স্কিল, (৩) পরে তৃতীয় বিষয় (যেমন খেলাধুলা, নিউজ) যোগ করা এক লাইনে সম্ভব।

**Classifier কে করবে — আপনি প্রশ্ন করেছিলেন।** তিনটা উপায় আছে:
| উপায় | খরচ | নির্ভুলতা | কখন ব্যবহার |
|---|---|---|---|
| Keyword Match (এই প্রজেক্টে ✅) | ফ্রি | ৮৫% | Beginner-এর জন্য সেরা, ব্যাখ্যা করা যায় |
| n8n AI Agent + LLM (Gemini/GPT) | প্রায় ফ্রি টায়ার | ৯৫%+ | Phase-2 আপগ্রেড |
| Python ML Classification | ফ্রি, জটিল | — | শেখার জন্য পরে |

---

## 1. VS Code-এ প্রজেক্ট সেটআপ ⚙️

1. VS Code খুলুন → `File > Open Folder` → এই `masterda-ai` ফোল্ডারটা সিলেক্ট করুন
2. ফাইলগুলো:
   - `index.html` — পেজের কাঠামো (Hero, Chat, Input বার)
   - `style.css` — ডিজাইন (মাত্র ~4 KB! কোনো heavy framework নেই, মোবাইলেও দ্রুত)
   - `script.js` — Send বাটনের মস্তিষ্ক: n8n-এ POST পাঠায়, উত্তর বাবলে দেখায়
   - `config.js` — **একটাই জায়গা** যেখানে Webhook URL বসাবেন
   - `n8n/` — Workflow JSON + প্রতিটা Code Node-এর কোড আলাদা ফাইলেও (কপি-পেস্টের জন্য)
3. টেস্ট: VS Code-এ **Live Server** extension থাকলে `index.html` রাইট-ক্লিক → "Open with Live Server"। অথবা ফাইলটা ডাবল-ক্লিক করলেই ব্রাউজারে খুলবে — Demo Mode-এ সুন্দর দেখাবে।

### কোডের গুরুত্বপূর্ণ অংশগুলো (বুঝে নিন, মুখস্থ নয়)
- **script.js → `askMasterda()`**: `fetch(WEBHOOK_URL, {method:'POST', body: JSON.stringify({message, sessionId})})` — এটাই আপনার সেন্ড বাটনের আসল কাজ।
- **script.js → `extractReply()`**: n8n যেকোনো ফরম্যাটে উত্তর পাঠালেও (`{reply}` / array / `{output}`) ঠিকমতো পড়তে পারে।
- **Demo Mode**: `config.js`-এ URL `YOUR-N8N-INSTANCE` থাকলে পেজ ডেমো উত্তর দেখায় — তাই GitHub Pages-এও প্রথম দিন থেকে পেজ "মরা" লাগবে না।

---

## 2. n8n সেটআপ — হৃদপিণ্ড চালু করুন ❤️

### 2.1 ফ্রি অ্যাকাউন্ট
- যান: **https://n8n.io** → "Start free" → 14 দিনের Cloud Trial (কার্ড লাগে না)
- অথবা স্থায়ী ফ্রি চান? → Section 7 দেখুন (Render / Oracle Cloud)

### 2.2 Workflow ইম্পোর্ট (সবচেয়ে সহজ পথ — ২ মিনিট)
1. n8n Dashboard → **Workflows → Import from File**
2. `n8n/masterda-router-workflow.json` সিলেক্ট করুন
3. নিচের মতো 13টা Node দেখবেন: Webhook → Classifier → IF → Weather শাখা (4 Node) / History শাখা (4 Node) → 2টা Respond

### 2.3 হাতে বানাতে চাইলে (শেখার জন্য) — Node-by-Node টেবিল
| # | Node | টাইপ | কী করে | গুরুত্বপূর্ণ সেটিং |
|---|------|------|--------|------------------|
| 1 | Webhook | Webhook | পেজ থেকে POST গ্রহণ | Method=`POST`, Path=`masterda-chat`, Respond=`Using 'Respond to Webhook' Node` |
| 2 | 1. Classifier | Code (JS) | weather/history সিদ্ধান্ত + শহর/বিষয় বের করা | `n8n/classifier-code.js`-এর কোড পেস্ট করুন |
| 3 | Is Weather? | IF | শাখা বদল | Condition: `type equals weather` |
| 4 | Weather: Geocoding API | HTTP Request | "Dhaka" → lat/long | GET `geocoding-api.open-meteo.com/v1/search?name={{city}}&count=1` |
| 5 | Prepare Forecast | Code | lat/long আলাদা করা | কোড JSON ফাইলে দেওয়া আছে |
| 6 | Weather: Forecast API | HTTP Request | তাপমাত্রা, বৃষ্টি, বাতাস | GET `api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=...` |
| 7 | Weather Formatter | Code | API উত্তর → বাংলা বাক্য | `n8n/weather-formatter-code.js` |
| 8 | Respond: Weather | Respond to Webhook | উত্তর পেজে ফেরত | Respond With = JSON |
| 9–13 | History শাখা | HTTP ×2 + Code ×2 + Respond | Wikipedia থেকে তথ্য | `n8n/history-formatter-code.js` |

### 2.4 Classifier-টা একটু গভীরে বুঝুন (আপনার আসল প্রশ্নের উত্তর)
`classifier-code.js` তিনটা কাজ করে:
1. **Keyword Match** — বাংলায় `আবহাওয়া, তাপমাত্রা, বৃষ্টি` আর ইংরেজিতে `weather, temperature, rain` থাকলে weather; `ইতিহাস, মুক্তিযুদ্ধ` থাকলে history।
2. **শহর চেনা** — বাংলা→English ডিকশনারি: `ঢাকা→Dhaka, চট্টগ্রাম→Chattogram, লন্ডন→London`… (Open-Meteo বাংলা নামে কাজ করে না, তাই অনুবাদ দরকার)।
3. **বিষয় পরিষ্কার করা** — "বাংলাদেশের ইতিহাস বলো" → query: `বাংলাদেশ`।

> 💡 **Python সংস্করণ:** n8n Code Node-এ Language = Python বেছে একই লজিক লেখা যায় (`requests` ছাড়াই শুধু keyword/dict দিয়ে)। তবে HTTP Request Node আলাদা রাখলে JS-ই সুবিধাজনক, কারণ `$('Prepare Forecast').item.json` দিয়ে আগের Node-এর ডেটা সহজে নেওয়া যায়। Python দিয়ে API কল করতে চাইলে Phase-2 প্রজেক্টে সেটা আলাদাভাবে শেখাবো।

### 2.5 টেস্ট করুন
1. Webhook Node-এ **Listen for Test Event** চাপুন
2. ওয়েবপেজে (Live Server) লিখুন: `ঢাকার আবহাওয়া কেমন?` → n8n-এ ডেটা এলে **Execute** দেখুন
3. ঠিক থাকলে উপরে **Active** টগল ON করুন → এখন **Production URL** পাবেন:
   `https://your-instance.app.n8n.cloud/webhook/masterda-chat`
4. এই URL-টা `config.js`-এ বসান:
   ```js
   WEBHOOK_URL: "https://your-instance.app.n8n.cloud/webhook/masterda-chat"
   ```
5. পেজ রিফ্রেশ → উপরে সবুজ **"● Live · n8n Connected"** দেখলেই জয়! 🎉

---

## 3. GitHub-এ পুশ করুন 🐙

```bash
git init
git add .
git commit -m "Masterda AI - Weather & History chatbot with n8n"
git branch -M main
git remote add origin https://github.com/আপনারUsername/masterda-ai.git
git push -u origin main
```
(github.com-এ গিয়ে আগে `masterda-ai` নামে Public রিপো ঠিকানা তৈরি করে নিন।)

## 4. GitHub Pages-এ Live করুন 🌐
1. রিপো → **Settings → Pages**
2. Source: `Deploy from a branch` → Branch: `main` / `(root)` → **Save**
3. ১–২ মিনিটে আপনার সাইট: `https://আপনারUsername.github.io/masterda-ai/`
4. মোবাইলে খুলে দেখুন — রেসপন্সিভ ডিজাইন অটো-adjust হবে 📱 (CSS-এর `@media` অংশটা দেখুন)

> ⚠️ সত্যি কথা: GitHub Pages শুধু ফ্রন্টএন্ড হোস্ট করে, n8n চালায় না। তাই n8n Cloud/Render-এর URL-টাই আসল ব্যাকএন্ড।

## 5. বিকল্প ফ্রি হোস্টিং (Frontend)
| প্ল্যাটফর্ম | ঠিকানা | কেন |
|---|---|---|
| **Vercel** | https://vercel.com | GitHub কানেক্ট করলেই auto-deploy, সবচেয়ে সহজ |
| **Netlify** | https://app.netlify.com | Drag-&-drop ফোল্ডার দিলেও লাইভ |

## 6. n8n-কে ফ্রি সার্ভারে স্থায়ী Live রাখা 🖥️
| অপশন | ঠিকানা | সুবিধা | অসুবিধা |
|---|---|---|---|
| **n8n Cloud Trial** | https://n8n.io/pricing | সেটআপ ২ মিনিট | 14 দিন পর paid |
| **Render Blueprint** | https://render.com/hosting/n8n | ফ্রি Web Service + Postgres, এক ক্লিকে | ঘুমিয়ে যায় (wake হতে ~30–50s), তখন পেজে সতর্কবার্তা আসবে |
| **Oracle Cloud Always Free** | https://www.oracle.com/cloud/free/ | **সত্যিকারের স্থায়ী ফ্রি VM**, কখনো ঘুমায় না | সেটআপ একটু কঠিন (Docker), Phase-2-এ শেখাবো |

**আমার পরামর্শ:** এখন Cloud Trial দিয়ে পোর্টফোলিও ছবি/ভিডিও তুলুন → তারপর Render-এ migrate করুন → ক্লায়েন্ট পেলে Oracle/Dedicated-এ যান।

## 7. Testing Checklist ✅
- [ ] `ঢাকার আবহাওয়া কেমন?` → তাপমাত্রা + আর্দ্রতা
- [ ] `What is the weather in London?` → London-এর তথ্য
- [ ] `চট্টগ্রামে বৃষ্টি হবে কি?` → বৃষ্টি শাখা
- [ ] `বাংলাদেশের ইতিহাস বলো` → Wikipedia सारাংশ
- [ ] `মুক্তিযুদ্ধের ইতিহাস সংক্ষেপে বলো` → ইতিহাস শাখা
- [ ] মোবাইল viewport-এ লেআউট ঠিক আছে?
- [ ] n8n বন্ধ করে দিলে পেজ ভাঙে না তো? (Demo/error বার্তা)

## 8. Portfolio & LinkedIn-এ সাজান 🏆
**প্রজেক্ট টাইটেল:** `Masterda AI — Multi-Agent Weather & History Chatbot | n8n + JavaScript Automation`

**LinkedIn "Featured"/Project বিবরণ (কপি করুন):**
> Built *Masterda AI*, a bilingual (Bangla/English) chatbot web app with a single n8n Webhook Router that classifies user intent (Weather vs. History) and routes it to two specialist sub-workflows — Open-Meteo weather API and Wikipedia knowledge API — returning live answers to a Claude-style chat interface.
> **Stack:** HTML · CSS · JavaScript · n8n · REST APIs (Open-Meteo, Wikipedia) · GitHub Pages
> **Highlights:** Intent classification in Code node · Multi-branch workflow routing · Fully responsive, lightweight UI (<50 KB) · Deployed live & portfolio-ready

**LinkedIn-এ কোথায় অ্যাড করবেন:** প্রোফাইল → **Add profile section → Projects** (শিরোনাম + লিংক + ছবি), আর একটা পোস্টে Live লিংক + স্ক্রিনশট দিলে reach বেশি। পোস্টের হুক: *"আমি n8n দিয়ে একটাই Webhook থেকে আবহাওয়া আর ইতিহাস — দুই Agent চালানো শিখলাম 🤖"*

## 9. Troubleshooting 🔧
| সমস্যা | কারণ | সমাধান |
|---|---|---|
| পেজে Demo Mode দেখাচ্ছে | config.js-এ YOUR-N8N placeholder | Production Webhook URL বসান |
| 404 / No Recognition | Workflow Active নয় | n8n-এ Active টগল ON করুন |
| CORS error | ব্রাউজার block | n8n Cloud-এ সাধারণত হয় না; self-host হলে Webhook Node-এ Allowed Origins = `*` |
| উত্তর আসতে ৩০s+ | Render free tier ঘুমন্ত | প্রথম রিকোয়েস্টে wake হয়, পরেরবার ঠিক |
| শহর ভুল আসছে | নতুন বাংলা নাম dict-এ নেই | `classifier-code.js`-এর CITY_MAP-এ যোগ করুন |

## 10. Phase-2 Roadmap (এরপর কী শিখবেন) 🚀
1. **AI Agent Classifier** — Gemini/GPT দিয়ে keyword-এর বদলে আসল বোঝাপড়া
2. **Python Code Node** — requests দিয়ে API + ডেটা প্রসেসিং
3. **Data/Chart** — ৭ দিনের আবহাওয়া গ্রাফ (Chart.js)
4. **Database স্মৃতি** — Postgres/SQLite-এ চ্যাট হিস্ট্রি
5. **PWA** — মোবাইলে অ্যাপের মতো ইনস্টল

---
*তৈরি: আপনার AI Automation ট্রেইনার · পরের ধাপ: Section 2 অনুসরণ করে n8n Trial চালু করে screenshot পাঠান, আমি live-এ debug করে দেব।* 💪
