// n8n server বদলালে শুধু N8N লাইনটি বদলান
const N8N = "https://chinno-pothik.app.n8n.cloud/webhook/";
window.APP_CONFIG = {
  WEBHOOK_URL: N8N + "masterdar-ai",
  IMAGE_URL: N8N + "search-image",
  TIMEOUT_MS: 90000,
  // নতুন হোমওয়ার্ক = এখানে একটি নতুন লাইন
  PROJECTS: [
    { icon:"🌦️", title:"আবহাওয়া", text:"যে কোনো শহরের এখনকার আবহাওয়া জানুন।", link:"chat.html?q="+encodeURIComponent("ঢাকার আবহাওয়া কেমন?"), action:"আবহাওয়া জানুন", color:"#5ee6c5" },
    { icon:"🏛️", title:"ইতিহাস", text:"ঘটনা, সাল আর মানুষ নিয়ে প্রশ্ন করুন।", link:"chat.html?q="+encodeURIComponent("পলাশীর যুদ্ধ কেন হয়েছিল?"), action:"প্রশ্ন করুন", color:"#ffb547" },
    { icon:"🖼️", title:"ছবি খোঁজা", text:"একটি শব্দ লিখুন, তিনটি ছবি দেখুন।", link:"image.html", action:"ছবি খুঁজুন", color:"#a99bff" }
  ]
};
