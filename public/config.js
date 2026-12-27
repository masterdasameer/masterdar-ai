// n8n server বদলালে শুধু N8N লাইনটি বদলান অথবা চালান: python3 manage_portfolio.py n8n
const N8N = "https://chinno-pothik.app.n8n.cloud/webhook/";
window.APP_CONFIG = {
  "WEBHOOK_URL": "https://chinno-pothik.app.n8n.cloud/webhook/masterdar",
  "IMAGE_URL": "https://chinno-pothik.app.n8n.cloud/webhook/masterdar",
  "TIMEOUT_MS": 90000,
  "siteName": "Masterdar AI",
  "bengaliName": "মাস্টারদার AI",
  "ownerName": "Masterda Sameer",
  "ownerNameBn": "সমীরন গোস্বামী (মাস্টারদা সমীর)",
  "email": "master.sameer.py@gmail.com",
  "PROJECTS": [
    {
      "id": "weather-history",
      "title": "Weather",
      "bengaliTitle": "আবহাওয়া",
      "text": "যেকোনো শহরের এখনকার আবহাওয়া জানুন — সরাসরি লাইভ চ্যাটে অথবা sanitized n8n webhook দিয়ে।",
      "category": "Live Assistant",
      "status": "in-progress",
      "githubUrl": "https://github.com/masterdasameer/masterdar-ai",
      "publicWebhookUrl": "https://chinno-pothik.app.n8n.cloud/webhook/masterdar",
      "link": "./projects/weather-history/",
      "workflowExportPath": "./workflows/masterdar-hub.json"
    },
    {
      "id": "history-qa",
      "title": "History Q&A",
      "bengaliTitle": "ইতিহাস",
      "text": "ইতিহাসের গুরুত্বপূর্ণ ঘটনা, সাল এবং ব্যক্তিত্ব নিয়ে প্রশ্ন করুন সহজ ও গুছানো উত্তরের জন্য।",
      "category": "Learning Module",
      "status": "completed",
      "githubUrl": "https://github.com/masterdasameer/masterdar-ai",
      "publicWebhookUrl": "https://chinno-pothik.app.n8n.cloud/webhook/masterdar",
      "link": "./projects/weather-history/",
      "workflowExportPath": "./workflows/masterdar-hub.json"
    },
    {
      "id": "image-search",
      "title": "Image Search",
      "bengaliTitle": "ছবি খোঁজা",
      "text": "একটি শব্দ লিখে ছবি খুঁজুন — API key ব্রাউজারে না রেখে নিরাপদ n8n পাইপলাইনের মাধ্যমে।",
      "category": "Search & Media",
      "status": "in-progress",
      "githubUrl": "https://github.com/masterdasameer/masterdar-ai",
      "publicWebhookUrl": "https://chinno-pothik.app.n8n.cloud/webhook/masterdar",
      "link": "./projects/image-search/",
      "workflowExportPath": "./workflows/masterdar-hub.json"
    }
  ]
};
