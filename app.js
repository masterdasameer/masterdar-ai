const CONFIG = window.APP_CONFIG || { WEBHOOK_URL: "", TIMEOUT_MS: 90000 };

const chatLog = document.getElementById("chatLog");
const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const ctaBtn = document.getElementById("ctaBtn");
const backBtn = document.getElementById("backBtn");
const heroSection = document.getElementById("heroSection");
const chatSection = document.getElementById("chatSection");

ctaBtn.addEventListener("click", () => {
  chatSection.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => input.focus(), 500);
});

backBtn.addEventListener("click", () => {
  heroSection.scrollIntoView({ behavior: "smooth" });
});

function addBubble(text, kind) {
  const div = document.createElement("div");
  div.className = "bubble bubble--" + kind;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
  return div;
}

function addTypingBubble() {
  const div = document.createElement("div");
  div.className = "bubble bubble--ai";
  div.innerHTML = '<span class="typing-dots"><span></span><span></span><span></span></span>';
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
  return div;
}

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 120) + "px";
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;

  addBubble(message, "user");
  input.value = "";
  input.style.height = "auto";
  input.disabled = true;
  sendBtn.disabled = true;

  const typingBubble = addTypingBubble();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.TIMEOUT_MS);

  try {
    const response = await fetch(CONFIG.WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    typingBubble.remove();

    if (!response.ok) {
      addBubble("সার্ভারে সমস্যা হয়েছে (status: " + response.status + ")। একটু পরে আবার চেষ্টা করুন।", "error");
      return;
    }

    const data = await response.json();
    if (data.reply === undefined) {
      addBubble("উত্তর পাওয়া যায়নি। (reply ফিল্ড খালি)", "error");
    } else {
      addBubble(data.reply, "ai");
    }
  } catch (error) {
    clearTimeout(timer);
    typingBubble.remove();
    addBubble("সংযোগে সমস্যা হয়েছে। ইন্টারনেট দেখুন অথবা একটু পরে চেষ্টা করুন।", "error");
  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
});