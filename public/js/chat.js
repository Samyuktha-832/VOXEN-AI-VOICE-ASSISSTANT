let currentUser = null;
let isRecording = false;
let recognition = null;

document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token");
  const userParam = urlParams.get("user");

  if (token && userParam) {
    currentUser = JSON.parse(decodeURIComponent(userParam));
    displayUserInfo(currentUser);
    sessionStorage.setItem("token", token);
    initializeChat();
    initializeVoiceRecognition();
    generateStars();
  } else if (sessionStorage.getItem("token")) {
    fetchUserProfile();
  } else {
    const devUser = { username: "dev-user", full_name: "Developer Mode" };
    currentUser = devUser;
    sessionStorage.setItem("token", "dev-token");
    displayUserInfo(devUser);
    initializeChat();
    initializeVoiceRecognition();
    generateStars();
  }
});

function displayUserInfo(user) {
  currentUser = user;
  const userName = document.getElementById("userName");
  const avatar = document.getElementById("userAvatar");

  if (userName) userName.textContent = user.full_name || user.username;
  if (avatar && user.profile_picture) {
    avatar.src = user.profile_picture;
    avatar.style.display = "block";
  }
}

async function fetchUserProfile() {
  try {
    const token = sessionStorage.getItem("token");
    const res = await fetch("/api/auth/profile", {
      headers: { Authorization: "Bearer " + token },
    });
    if (res.ok) {
      const data = await res.json();
      displayUserInfo(data.user);
      initializeChat();
      initializeVoiceRecognition();
      generateStars();
    } else throw new Error("Failed to fetch profile");
  } catch (err) {
    console.error(err);
    sessionStorage.removeItem("token");
    alert("Authentication failed. Redirecting to login.");
    window.location.href = "/";
  }
}

function initializeChat() {
  const chatInput = document.getElementById("chatInput");
  const sendBtn = document.getElementById("sendBtn");

  chatInput.addEventListener("input", function () {
    this.style.height = "auto";
    this.style.height = Math.min(this.scrollHeight, 120) + "px";
    sendBtn.disabled = !this.value.trim();
  });

  chatInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  sendBtn.addEventListener("click", sendMessage);
}

function initializeVoiceRecognition() {
  if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      isRecording = true;
      document.getElementById("voiceBtn").classList.add("recording");
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const chatInput = document.getElementById("chatInput");
      chatInput.value = transcript;
      chatInput.style.height = "auto";
      chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + "px";
      document.getElementById("sendBtn").disabled = false;
    };
    recognition.onend = () => {
      isRecording = false;
      document.getElementById("voiceBtn").classList.remove("recording");
    };
    recognition.onerror = (e) => {
      console.error(e);
      isRecording = false;
      document.getElementById("voiceBtn").classList.remove("recording");
    };

    document.getElementById("voiceBtn").addEventListener("click", () => {
      if (!recognition) return;
      if (isRecording) recognition.stop();
      else recognition.start();
    });
  } else {
    document.getElementById("voiceBtn").style.display = "none";
  }
}

async function sendMessage() {
  const input = document.getElementById("chatInput");
  const message = input.value.trim();
  if (!message) return;

  const chatBox = document.getElementById("chatBox");
  const userMsg = document.createElement("div");
  userMsg.textContent = "📩 User: " + message;
  chatBox.appendChild(userMsg);
  input.value = "";

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    if (!res.ok) throw new Error("Backend error");

    const data = await res.json();

    const botMsg = document.createElement("div");
    botMsg.innerHTML = `<b>🤖 Bot:</b> ${data.reply || "(no reply)"}`;
    chatBox.appendChild(botMsg);

    if (data.audio_base64) {
      const audioBytes = Uint8Array.from(
        atob(data.audio_base64),
        (c) => c.charCodeAt(0)
      );
      const blob = new Blob([audioBytes], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
      const audioPlayer = document.getElementById("audioPlayer");
      audioPlayer.src = url;
      audioPlayer.play().catch((err) => console.warn("Autoplay blocked", err));
    }

    chatBox.scrollTop = chatBox.scrollHeight;
  } catch (err) {
    console.error(err);
    const errorMsg = document.createElement("div");
    errorMsg.textContent = "⚠️ Error connecting to backend!";
    chatBox.appendChild(errorMsg);
  }
}

function generateStars() {
  const container = document.querySelector(".stars");
  if (!container) return;

  for (let i = 0; i < 100; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.style.top = Math.random() * 100 + "%";
    star.style.left = Math.random() * 100 + "%";
    star.style.animationDelay = Math.random() * 3 + "s";
    container.appendChild(star);
  }
}
