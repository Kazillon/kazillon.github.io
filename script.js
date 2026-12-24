const revealItems = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealItems.forEach(item => revealObserver.observe(item));

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});
navLinks?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open menu");
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const glow = document.querySelector(".cursor-glow");
if (glow && window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.addEventListener("pointermove", event => {
    glow.style.left = event.clientX + "px";
    glow.style.top = event.clientY + "px";
  }, { passive: true });
}

// Live clock, local weather and Discord presence.
const clock = document.querySelector("#live-clock");
function updateClock() {
  if (clock) clock.textContent = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Adelaide", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date()) + " ACST";
}
updateClock();
setInterval(updateClock, 1000);

const weatherCodes = {
  0: ["Clear sky", "☼"], 1: ["Mainly clear", "☀"], 2: ["Partly cloudy", "◐"], 3: ["Overcast", "☁"],
  45: ["Foggy", "≋"], 48: ["Rime fog", "≋"], 51: ["Light drizzle", "☂"], 53: ["Drizzle", "☂"], 55: ["Heavy drizzle", "☂"],
  61: ["Light rain", "☂"], 63: ["Rain", "☂"], 65: ["Heavy rain", "☂"], 71: ["Light snow", "❄"], 73: ["Snow", "❄"], 75: ["Heavy snow", "❄"],
  80: ["Rain showers", "☂"], 81: ["Rain showers", "☂"], 82: ["Heavy showers", "☂"], 95: ["Thunderstorm", "ϟ"], 96: ["Thunderstorm", "ϟ"], 99: ["Thunderstorm", "ϟ"]
};
async function loadWeather() {
  try {
    const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-34.9285&longitude=138.6007&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=Australia%2FAdelaide");
    if (!response.ok) throw new Error("Weather unavailable");
    const data = await response.json();
    const current = data.current;
    const [condition, icon] = weatherCodes[current.weather_code] || ["Current conditions", "◌"];
    document.querySelector("#weather-temp").textContent = Math.round(current.temperature_2m) + "°";
    document.querySelector("#weather-condition").textContent = condition;
    document.querySelector("#weather-icon").textContent = icon;
    document.querySelector("#weather-feels").textContent = Math.round(current.apparent_temperature) + "°";
    document.querySelector("#weather-wind").textContent = Math.round(current.wind_speed_10m) + " km/h";
    document.querySelector("#weather-time").textContent = "ADELAIDE";
  } catch {
    document.querySelector("#weather-condition").textContent = "Forecast unavailable";
  }
}
loadWeather();

const DISCORD_USER_ID = ""; // Add your numeric Discord user ID to enable live presence.
async function loadDiscordPresence() {
  if (!DISCORD_USER_ID) return;
  try {
    const response = await fetch("https://api.lanyard.rest/v1/users/" + encodeURIComponent(DISCORD_USER_ID));
    const payload = await response.json();
    if (!payload.success) throw new Error("Presence unavailable");
    const user = payload.data;
    const profile = user.discord_user;
    const name = profile.global_name || profile.username;
    document.querySelector("#discord-name").textContent = name;
    const status = user.discord_status || "offline";
    const state = document.querySelector("#discord-state");
    state.className = "discord-state " + status;
    const activities = user.activities || [];
    const custom = activities.find(activity => activity.type === 4 && activity.state);
    const activity = activities.find(item => item.type !== 4);
    document.querySelector("#discord-activity").textContent = custom?.state || (activity ? activity.name + (activity.details ? " · " + activity.details : "") : status === "offline" ? "Currently offline" : "Online and around");
    document.querySelector("#discord-foot").textContent = "STATUS / " + status.toUpperCase();
    if (profile.avatar) document.querySelector(".discord-avatar").innerHTML = '<img alt="" src="https://cdn.discordapp.com/avatars/' + profile.id + '/' + profile.avatar + '.png?size=96">';
  } catch {
    document.querySelector("#discord-activity").textContent = "Presence could not be loaded";
  }
}
loadDiscordPresence();
if (DISCORD_USER_ID) setInterval(loadDiscordPresence, 30000);

// Music player. Add track objects with direct audio file URLs in the array below.
const tracks = [
  // { title: "Track title", artist: "Artist", src: "https://your-audio-file.mp3", cover: "https://image-url.jpg" }
];
let trackIndex = 0;
const audio = document.querySelector("#audio-player");
const playButton = document.querySelector("#play-track");
const musicCard = document.querySelector(".music-card");
const progress = document.querySelector("#track-progress");
const progressFill = document.querySelector("#track-progress-fill");
const trackTime = document.querySelector("#track-time");
function showTrack() {
  const track = tracks[trackIndex];
  if (!track) {
    document.querySelector("#track-title").textContent = "A little soundtrack";
    document.querySelector("#track-artist").textContent = "Add a track in script.js";
    playButton.disabled = true;
    playButton.style.opacity = ".45";
    return;
  }
  document.querySelector("#track-title").textContent = track.title;
  document.querySelector("#track-artist").textContent = track.artist;
  if (track.cover) document.querySelector(".album-art").style.backgroundImage = "url('" + track.cover + "')";
  audio.src = track.src;
  playButton.disabled = false;
  playButton.style.opacity = "1";
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "00:00";
  return Math.floor(seconds / 60).toString().padStart(2, "0") + ":" + Math.floor(seconds % 60).toString().padStart(2, "0");
}
playButton.addEventListener("click", async () => {
  if (!tracks.length) return;
  if (audio.paused) {
    try { await audio.play(); } catch { document.querySelector("#track-artist").textContent = "Audio could not be played"; }
  } else audio.pause();
});
audio.addEventListener("play", () => { playButton.textContent = "Ⅱ"; musicCard.classList.add("playing"); });
audio.addEventListener("pause", () => { playButton.textContent = "▶"; musicCard.classList.remove("playing"); });
audio.addEventListener("timeupdate", () => {
  progressFill.style.width = audio.duration ? (audio.currentTime / audio.duration * 100) + "%" : "0%";
  trackTime.textContent = formatTime(audio.currentTime);
});
audio.addEventListener("loadedmetadata", () => { trackTime.textContent = "00:00 / " + formatTime(audio.duration); });
audio.addEventListener("ended", () => { if (tracks.length > 1) { trackIndex = (trackIndex + 1) % tracks.length; showTrack(); audio.play(); } else { audio.currentTime = 0; } });
document.querySelector("#next-track").addEventListener("click", () => { if (tracks.length > 1) { trackIndex = (trackIndex + 1) % tracks.length; showTrack(); audio.play(); } });
document.querySelector("#prev-track").addEventListener("click", () => { if (tracks.length > 1) { trackIndex = (trackIndex - 1 + tracks.length) % tracks.length; showTrack(); audio.play(); } });
progress.addEventListener("click", event => {
  if (!audio.duration) return;
  const bounds = progress.getBoundingClientRect();
  audio.currentTime = ((event.clientX - bounds.left) / bounds.width) * audio.duration;
});
showTrack();
