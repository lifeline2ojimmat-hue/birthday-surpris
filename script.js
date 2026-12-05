/* =====================================================================
   Atika's Birthday Surprise — script.js
   1) Secret lock screen   2) Birthday site   3) Built-in song
   ===================================================================== */
const $ = id => document.getElementById(id);
/* ---------- THINGS YOU CAN EDIT ---------- */
const HINT_TEXT = "It's something only Jimmat would know 💗";
const SCRATCH_TEXT = "You're one of the loveliest surprises of my year. Happy Birthday, Atika! 💗";
const WHATSAPP_NUMBER = "";   /* Jimmat's number with country code and no + or spaces, e.g. "919876543210". Leave "" to let her pick the contact. */
const REPLY_TEXT = "Thank you Jimmat 💗 I loved my birthday surprise!";
const EASTER_EGG = { title: "You found the secret! 🥹", text: "Only someone who looks closely finds this one.\n\nThank you for being you, Atika. 💗" };
const OPEN_WHEN = [
  { emoji: "💭", title: "Open when you miss someone", text: "Kind thoughts travel faster than distance.\n\nSomeone is smiling because of you right now. ♡" },
  { emoji: "😊", title: "Open when you need a smile", text: "Here is a smile, just for you: 😊\n\nNow think of the last thing that made you laugh, and hold on to it for a moment." },
  { emoji: "🌙", title: "Open when you feel tired", text: "You've done enough for today.\n\nRest, drink some water and be proud of yourself. Tomorrow will be kinder. 💗" },
  { emoji: "🎂", title: "Open when it's your birthday", text: "Happy Birthday, Atika! 🎂\n\nAnother year of you being you, and that is a lovely thing." }
];
const COUPONS = [
  { emoji: "📞", title: "One long call", note: "As long as you want" },
  { emoji: "🎬", title: "One movie night", note: "You pick the movie" },
  { emoji: "🍦", title: "One ice cream", note: "Any flavour you like" },
  { emoji: "🎵", title: "One song of your choice", note: "I'll listen to it, no skipping" },
  { emoji: "🍫", title: "One favourite snack", note: "Delivered with a smile" },
  { emoji: "🎁", title: "One little surprise", note: "Valid any time" }
];
const REASONS = [
  "Your smile can make an ordinary day feel brighter 😊",
  "Talking to you always feels easy and warm",
  "You make small moments feel special",
  "Your kindness shows in the little things",
  "You have a beautiful way of seeing life ✨",
  "You deserve every good thing, and it shows",
  "Your laugh is contagious",
  "You make people feel comfortable being themselves",
  "Getting to know you has been a lovely surprise",
  "Because you're simply you, Atika 💗"
];
const WISHES = [
  "May every smile today stay with you all year 😊",
  "May all your dreams come true ✨",
  "Good health and a happy heart, always 💗",
  "Many sweet surprises ahead 🎁",
  "Success in everything you try 🌟",
  "Peace, laughter and beautiful days 🌷",
  "And lots of lovely memories 🦋"
];
const SLIDES = [
  { src: "assets/photos/sky-heart.webp",  cap: "Hearts in the sky ♡",  alt: "Two cartoon lovers making a heart with their hands" },
  { src: "assets/photos/kiss-marks.webp", cap: "Infinite 💋",    alt: "A cartoon couple with kisses on his face" },
  { src: "assets/photos/garden.webp",     cap: "A flower for you 🌸",  alt: "A flower tucked in her hair in a sunny garden" },
  { src: "assets/photos/cat-love.webp",   cap: "Sending all my love",  alt: "A fluffy cat making a heart with its paws" },
  { src: "assets/photos/hug-night.webp",  cap: "Happy faces only ✨",  alt: "A happy cartoon couple hugging" },
  { src: "assets/photos/zootopia.webp",   cap: "Best partners 🦊🐰",   alt: "A fox and a bunny taking a selfie" },
  { src: "assets/photos/forest.webp",     cap: "Always by your side",  alt: "A cartoon couple in a green forest" },
  { src: "assets/photos/scared.webp",     cap: "always loved 🙈",     alt: "A funny scared cartoon pair" },
  { src: "assets/photos/cat-hats.webp",   cap: "Us, but cuter 🐱",     alt: "Two kittens in cute hats" }
];
/* To add your own photos: put them in assets/photos/ and add a line to SLIDES above. */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- small helpers ---------- */
let toastTimer;
function showToast(message) {
  const toast = $("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}


/* =====================================================================
   SOUND EFFECTS  (tiny synthesized sounds — no audio files needed)
   typing blip on every digit, soft buzz when wrong, chime on unlock
   ===================================================================== */
const sfx = (() => {
  let ctx = null;
  function ready() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
    } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(freq, start, dur, type = "sine", vol = 0.12, slideTo = null) {
    const c = ready(); if (!c) return;
    const t = c.currentTime + start;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  const notes = [659.25, 783.99, 880.0, 1046.5];            // E5 G5 A5 C6 (cute rising keys)
  return {
    wake: ready,
    tap()   { tone(520, 0, .09, "triangle", .10); tone(780, .05, .12, "sine", .08); },
    key(i)  { tone(notes[i % 4], 0, .16, "sine", .13); tone(notes[i % 4] * 2, 0, .07, "triangle", .04); },
    back()  { tone(330, 0, .07, "triangle", .08); },
    wrong() { tone(220, 0, .16, "square", .05, 150); tone(196, .17, .22, "square", .05, 120); },
    open()  { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => tone(f, k * .09, .5, "sine", .12)); },
    pop()   { tone(700, 0, .08, "triangle", .07, 1100); }
  };
})();

/* =====================================================================
   1) SECRET LOCK SCREEN
   The code is never written in plain text here — only a scrambled
   fingerprint of it is stored. (Good enough for a surprise; it is not
   bank-level security.)
   ===================================================================== */
const CODE_FINGERPRINT = 9005501165648241;
function fingerprint(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
const isCorrect = code => fingerprint("atika-lock:" + code) === CODE_FINGERPRINT;

const lock = $("lock");
const lockBtn = $("lockBtn");
const lockPanel = $("lockPanel");
const lockMsg = $("lockMsg");
const pins = [0, 1, 2, 3].map(i => $("pin" + i));
let unlocking = false;

/* floating hearts / flowers / stars behind the lock */
function spawnLockItem() {
  if (!lock || lock.classList.contains("gone")) return;
  const layer = $("lockFloat");
  if (Math.random() < 0.35) {
    const pics = ["growing-heart", "pixel-heart", "mending-heart", "heart-hands", "envelope"];
    const img = document.createElement("img");
    img.className = "f-img";
    img.src = "assets/stickers/" + pics[Math.floor(Math.random() * pics.length)] + ".webp";
    img.alt = "";
    img.style.left = Math.random() * 90 + "%";
    img.style.width = 28 + Math.random() * 22 + "px";
    img.style.animationDuration = 8 + Math.random() * 6 + "s";
    img.style.setProperty("--sway", (Math.random() * 60 - 30) + "px");
    img.style.setProperty("--turn", (Math.random() * 120 - 60) + "deg");
    layer.appendChild(img);
    setTimeout(() => img.remove(), 15000);
    return;
  }
  const item = document.createElement("span");
  item.className = "f-item";
  const symbols = ["♥", "♡", "✦", "✧", "🌸", "🌷", "💗", "✨", "🌺"];
  item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  item.style.left = Math.random() * 96 + "%";
  item.style.fontSize = 14 + Math.random() * 20 + "px";
  item.style.animationDuration = 7 + Math.random() * 6 + "s";
  item.style.setProperty("--sway", (Math.random() * 60 - 30) + "px");
  item.style.setProperty("--turn", (Math.random() * 160 - 80) + "deg");
  layer.appendChild(item);
  setTimeout(() => item.remove(), 14000);
}
let lockFloatTimer = null;
if (!reduceMotion) {
  for (let i = 0; i < 8; i++) setTimeout(spawnLockItem, i * 350);
  lockFloatTimer = setInterval(spawnLockItem, window.innerWidth < 600 ? 700 : 480);
}

/* tap the lock -> shackle pops, panel slides in */
function armLock() {
  if (lock.classList.contains("armed")) return;
  lock.classList.add("armed");
  sfx.tap();
  primeSong();                                   // lets the song start later on phones
  setTimeout(() => pins[0].focus({ preventScroll: true }), 650);
}
lockBtn.addEventListener("click", armLock);

/* four digit boxes */
function readCode() { return pins.map(p => p.value).join(""); }
function clearPins() { pins.forEach(p => { p.value = ""; p.classList.remove("filled"); }); }

pins.forEach((input, i) => {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(-1);
    input.classList.toggle("filled", !!input.value);
    if (input.value) { sfx.key(i); if (navigator.vibrate) navigator.vibrate(12); }
    if (input.value && i < pins.length - 1) pins[i + 1].focus();
    if (readCode().length === 4) setTimeout(checkCode, 180);
  });
  input.addEventListener("keydown", e => {
    if (e.key === "Backspace" && !input.value && i > 0) {
      sfx.back();
      pins[i - 1].value = "";
      pins[i - 1].classList.remove("filled");
      pins[i - 1].focus();
    } else if (e.key === "ArrowLeft" && i > 0) pins[i - 1].focus();
    else if (e.key === "ArrowRight" && i < 3) pins[i + 1].focus();
    else if (e.key === "Enter") checkCode();
  });
  input.addEventListener("focus", () => input.select());
  input.addEventListener("paste", e => {
    e.preventDefault();
    const digits = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 4);
    digits.split("").forEach((d, k) => { pins[k].value = d; pins[k].classList.add("filled"); });
    (pins[Math.min(digits.length, 3)]).focus();
    if (digits.length === 4) setTimeout(checkCode, 180);
  });
});
$("unlockBtn").addEventListener("click", checkCode);

let wrongCount = 0;
function wrongCode() {
  wrongCount++;
  if (wrongCount >= 1) $("hintBtn").hidden = false;
  lockMsg.innerHTML = "";
  const img = document.createElement("img");
  img.src = "assets/stickers/crying-heart.webp";
  img.alt = "";
  lockMsg.appendChild(img);
  lockMsg.appendChild(document.createTextNode("Oops! That's not the secret code."));
  lockMsg.classList.add("error");
  lockPanel.classList.remove("shake");
  void lockPanel.offsetWidth;                    // restart the shake
  lockPanel.classList.add("shake");
  sfx.wrong();
  if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
  setTimeout(() => { clearPins(); pins[0].focus(); }, 380);
}

function checkCode() {
  if (unlocking) return;
  const code = readCode();
  if (code.length < 4) {
    lockMsg.classList.add("error");
    lockMsg.textContent = "Enter all 4 digits, Atika ♡";
    return;
  }
  if (!isCorrect(code)) { wrongCode(); return; }

  /* correct! */
  unlocking = true;
  pins.forEach(p => p.blur());
  lockMsg.classList.remove("error");
  lockMsg.textContent = "Unlocked! 💗";
  lock.classList.add("unlocked");
  sfx.open();
  heartBurst();
  playSong();                                    // starts inside the user's own tap/typing
  preloadPlaylistInBackground();                 // warm the playlist after unlock
  setTimeout(() => {
    $("site").hidden = false;
    $("site").classList.add("reveal");
    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    startSiteHearts();
    initSiteExtras();
    lock.classList.add("leaving");
  }, 1000);
  setTimeout(() => {
    lock.classList.add("gone");
    clearInterval(lockFloatTimer);
    $("lockFloat").innerHTML = "";
    if (!song.paused) return;
    $("musicBtn").classList.add("nudge");        // gentle hint if the browser blocked autoplay
    showToast("Tap the ♫ button to play your song 🎶");
  }, 2300);
}

function heartBurst() {
  const r = lockBtn.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const bits = ["💗", "✨", "💖", "🌸", "✦", "💕", "🌷"];
  for (let i = 0; i < 26; i++) {
    const b = document.createElement("span");
    b.className = "burst";
    b.textContent = bits[i % bits.length];
    const a = (Math.PI * 2 * i) / 26 + Math.random() * .4;
    const d = 90 + Math.random() * 190;
    b.style.left = cx + "px";
    b.style.top = cy + "px";
    b.style.setProperty("--dx", Math.cos(a) * d + "px");
    b.style.setProperty("--dy", Math.sin(a) * d + "px");
    b.style.setProperty("--rot", (Math.random() * 120 - 60) + "deg");
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 1600);
  }
}

/* =====================================================================
   3) CUTE SONG PLAYLIST — Meri Banogi Kya starts on unlock.
   Tera Naam Doon is second and starts at 1:04; remaining tracks follow.
   ===================================================================== */
const LOOP_SONG = true;
const song = $("song");
const musicBtn = $("musicBtn");
const playBtn = $("playBtn");
const tracks = [
  { title: "Meri Banogi Kya", artist: "A little birthday surprise ♡", src: "assets/audio/song.mp3", start: 0 },
  { title: "Tera Naam Doon", artist: "A song just for you ♡", src: "assets/audio/tera-naam-doon.mp3", start: 64 },
  { title: "TUHIII MERAAAAA", artist: "Birthday playlist ♡", src: "assets/audio/kalank.mp3", start: 138 },
  { title: "Dilruba Dilnasheen", artist: "Birthday playlist ♡", src: "assets/audio/dilruba-dilnasheen.mp3", start: 20 },
  { title: "I Wanna Be Yours", artist: "Birthday playlist ♡", src: "assets/audio/i-wanna-be-yours.mp3", start: 40 },
  { title: "Alfaaz", artist: "Birthday playlist ♡", src: "assets/audio/alfaaz.mp3", start: 44 },
  { title: "Tu Chahiye", artist: "Birthday playlist ♡", src: "assets/audio/tu-chahiye.mp3", start: 40 },
  { title: "I Think They Call This Love", artist: "Birthday playlist ♡", src: "assets/audio/i-think-they-call-this-love.mp3", start: 0 },
  { title: "Zaalima", artist: "Birthday playlist ♡", src: "assets/audio/zaalima.mp3", start: 90 },
  { title: "Haareya", artist: "Birthday playlist ♡", src: "assets/audio/haareya.mp3", start: 8 }
];
let currentTrack = 0;
let primed = false;
let songWasPlayingBeforeVideo = false;
let activeVideo = null;
song.loop = false;

const fmt = s => {
  s = Math.max(0, Math.floor(s || 0));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

// Pre-buffer the playlist in the background after the visitor unlocks the page.
// This lets the browser cache audio before a song is selected, reducing the
// 5–6 second wait on slower connections. Browsers may still limit background
// downloads or autoplay, so playback remains initiated by the visitor's click.
const songWarmers = tracks.map(track => {
  const warmer = new Audio();
  warmer.preload = "none";
  warmer.src = track.src;
  warmer.load();
  return warmer;
});
let playlistPreloadStarted = false;
function warmSongForInstantPlay(index) {
  const warmer = songWarmers[index];
  if (warmer && warmer.preload !== "auto") {
    warmer.preload = "auto";
    warmer.load();
  }
}
function preloadPlaylistInBackground() {
  if (playlistPreloadStarted) return;
  playlistPreloadStarted = true;
  // Start the currently selected track first, then warm the rest without
  // blocking the UI. Reuse these URLs so the browser can serve from cache.
  const order = [currentTrack, ...tracks.map((_, i) => i).filter(i => i !== currentTrack)];
  order.forEach((index, position) => {
    const warmer = songWarmers[index];
    if (!warmer) return;
    const start = () => {
      warmer.preload = "auto";
      warmer.load();
    };
    if (position === 0) start();
    else setTimeout(start, position * 350);
  });
}

function renderSongPicker() {
  const picker = $("songPicker");
  picker.innerHTML = tracks.map((track, i) => `
    <button class="song-choice${i === currentTrack ? " active" : ""}" type="button" data-track="${i}" aria-pressed="${i === currentTrack}">
      <span class="song-choice-icon">${i % 2 ? "🎀" : "💗"}</span>
      <span class="song-choice-copy"><strong>${track.title}</strong><small>Starts at ${fmt(track.start)} · Play to end</small></span>
      <span class="song-choice-check">♡</span>
    </button>`).join("");
  picker.querySelectorAll(".song-choice").forEach(btn => {
    const index = Number(btn.dataset.track);
    // Desktop hover and mobile touch start buffering before the click handler.
    btn.addEventListener("pointerenter", () => warmSongForInstantPlay(index), { once: true });
    btn.addEventListener("pointerdown", () => warmSongForInstantPlay(index), { once: true });
    btn.addEventListener("focus", () => warmSongForInstantPlay(index), { once: true });
    btn.addEventListener("click", () => selectTrack(index, true));
  });
}
function setPlayingUI(on) {
  [musicBtn, $("wavePlayer")].forEach(el => el && el.classList.toggle("is-playing", on));
  musicBtn.setAttribute("aria-label", on ? "Pause song" : "Play song");
  playBtn.setAttribute("aria-label", on ? "Pause song" : "Play song");
  if (on) musicBtn.classList.remove("nudge");
}
function updateMediaSession() {
  if (!("mediaSession" in navigator)) return;
  const track = tracks[currentTrack];
  if ("MediaMetadata" in window) navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title, artist: track.artist, album: "Birthday Surprise ♡"
  });
  try {
    navigator.mediaSession.setActionHandler("play", playSong);
    navigator.mediaSession.setActionHandler("pause", () => song.pause());
    navigator.mediaSession.setActionHandler("previoustrack", () => selectTrack((currentTrack + tracks.length - 1) % tracks.length, true));
    navigator.mediaSession.setActionHandler("nexttrack", () => selectTrack((currentTrack + 1) % tracks.length, true));
  } catch (_) {}
}
function selectTrack(index, autoplay = false) {
  const wasPlaying = autoplay || !song.paused;
  currentTrack = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrack];
  song.pause();
  song.src = track.src;
  song.preload = "auto";
  song.load();
  document.querySelectorAll(".song-choice").forEach((btn, i) => {
    btn.classList.toggle("active", i === currentTrack);
    btn.setAttribute("aria-pressed", i === currentTrack ? "true" : "false");
  });
  $("timeNow").textContent = fmt(track.start);
  $("timeTotal").textContent = "—";
  updateMediaSession();

  // Start fetching/decoding immediately; apply the requested start offset as
  // soon as metadata is available. This avoids waiting for metadata before
  // requesting playback and lets the browser buffer while seeking.
  let offsetApplied = false;
  const applyOffset = () => {
    if (offsetApplied || !Number.isFinite(song.duration) || !song.duration) return;
    offsetApplied = true;
    const target = Math.min(track.start, Math.max(0, song.duration - 0.1));
    if (Math.abs(song.currentTime - target) > 0.75) song.currentTime = target;
    $("timeTotal").textContent = fmt(song.duration);
    $("timeNow").textContent = fmt(target);
    drawWave();
  };
  song.addEventListener("loadedmetadata", applyOffset, { once: true });
  song.addEventListener("durationchange", applyOffset, { once: true });
  if (wasPlaying) {
    // Call play in the same user interaction instead of waiting for metadata.
    const playRequest = song.play();
    if (playRequest && playRequest.catch) playRequest.catch(() => setPlayingUI(false));
  }
  if (song.readyState >= 1) applyOffset();
}
$("prevSong").addEventListener("click", () => selectTrack((currentTrack + tracks.length - 1) % tracks.length, true));
$("nextSong").addEventListener("click", () => selectTrack((currentTrack + 1) % tracks.length, true));
function primeSong() {
  if (primed) return;
  primed = true;
  song.muted = true;
  const p = song.play();
  if (p && p.then) p.then(() => {
    song.pause(); song.currentTime = tracks[currentTrack].start; song.muted = false;
  }).catch(() => { song.muted = false; });
  else { song.pause(); song.muted = false; }
}
function playSong() {
  if (activeVideo && !activeVideo.paused) return;
  song.muted = false;
  const p = song.play();
  if (p && p.catch) p.catch(() => setPlayingUI(false));
}
function toggleSong() {
  if (song.paused) {
    if (song.ended || song.currentTime < tracks[currentTrack].start) song.currentTime = tracks[currentTrack].start;
    playSong();
  } else song.pause();
}
musicBtn.addEventListener("click", toggleSong);
playBtn.addEventListener("click", toggleSong);
song.addEventListener("playing", () => setPlayingUI(true));
song.addEventListener("pause", () => setPlayingUI(false));
song.addEventListener("ended", () => {
  if (LOOP_SONG) {
    song.currentTime = tracks[currentTrack].start;
    playSong();
  } else selectTrack((currentTrack + 1) % tracks.length, true);
  $("timeNow").textContent = fmt(tracks[currentTrack].start);
  drawWave();
});
song.addEventListener("loadedmetadata", () => {
  $("timeTotal").textContent = fmt(song.duration);
  if (song.currentTime < tracks[currentTrack].start) song.currentTime = tracks[currentTrack].start;
  updateMediaSession(); drawWave();
});
song.addEventListener("timeupdate", () => {
  $("timeNow").textContent = fmt(song.currentTime);
  if ("mediaSession" in navigator && song.duration) {
    try { navigator.mediaSession.setPositionState({ duration: song.duration, playbackRate: song.playbackRate, position: song.currentTime }); } catch (_) {}
  }
});
renderSongPicker();
updateMediaSession();

/* Pause background music while any birthday video plays; resume only if it was playing before. */
document.querySelectorAll("video").forEach(video => {
  video.addEventListener("play", () => {
    if (activeVideo && activeVideo !== video) activeVideo.pause();
    activeVideo = video;
    songWasPlayingBeforeVideo = !song.paused;
    if (songWasPlayingBeforeVideo) song.pause();
  });
  const resumeMusic = () => {
    if (activeVideo !== video) return;
    activeVideo = null;
    if (songWasPlayingBeforeVideo) playSong();
    songWasPlayingBeforeVideo = false;
  };
  video.addEventListener("pause", resumeMusic);
  video.addEventListener("ended", resumeMusic);
});

/* Soft button click sound, synthesized locally (no extra audio asset required). */
let clickAudioContext;
function buttonClickSound() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    clickAudioContext ||= new Ctx();
    if (clickAudioContext.state === "suspended") clickAudioContext.resume();
    const osc = clickAudioContext.createOscillator();
    const gain = clickAudioContext.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, clickAudioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, clickAudioContext.currentTime + 0.055);
    gain.gain.setValueAtTime(0.0001, clickAudioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, clickAudioContext.currentTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, clickAudioContext.currentTime + 0.085);
    osc.connect(gain); gain.connect(clickAudioContext.destination);
    osc.start(); osc.stop(clickAudioContext.currentTime + 0.09);
  } catch (_) {}
}
document.addEventListener("click", e => {
  const button = e.target.closest("button");
  if (button && !button.disabled && !button.closest(".cute-edit-frame")) buttonClickSound();
});

/* ---------- pink heart-shaped waveform that follows the real song ----------
   AMP = loudness of the song (10 readings per second, measured from the clip),
   so the bars move exactly with the music. Works offline / on any host. */
const AMP = [0.02, 0.05, 0.1, 0.13, 0.16, 0.23, 0.32, 0.34, 0.36, 0.45, 0.57, 0.6, 0.56, 0.52, 0.45, 0.39, 0.42, 0.45, 0.43, 0.46, 0.51, 0.51, 0.56, 0.6, 0.58, 0.56, 0.57, 0.56, 0.53, 0.58, 0.67, 0.56, 0.49, 0.6, 0.71, 0.76, 0.79, 0.75, 0.64, 0.55, 0.5, 0.45, 0.39, 0.38, 0.39, 0.36, 0.43, 0.64, 0.74, 0.65, 0.61, 0.61, 0.57, 0.56, 0.6, 0.7, 0.76, 0.64, 0.52, 0.5, 0.57, 0.63, 0.71, 0.77, 0.63, 0.52, 0.66, 0.83, 0.77, 0.62, 0.65, 0.8, 0.84, 0.69, 0.55, 0.53, 0.54, 0.49, 0.53, 0.68, 0.79, 0.82, 0.8, 0.76, 0.77, 0.77, 0.71, 0.68, 0.77, 0.83, 0.7, 0.49, 0.51, 0.76, 0.79, 0.67, 0.63, 0.62, 0.63, 0.74, 0.73, 0.63, 0.68, 0.7, 0.63, 0.57, 0.5, 0.48, 0.68, 0.83, 0.75, 0.63, 0.64, 0.72, 0.77, 0.84, 0.75, 0.47, 0.44, 0.71, 0.82, 0.72, 0.64, 0.59, 0.58, 0.71, 0.8, 0.71, 0.64, 0.6, 0.51, 0.47, 0.51, 0.61, 0.75, 0.74, 0.61, 0.62, 0.73, 0.8, 0.81, 0.87, 0.82, 0.6, 0.44, 0.45, 0.49, 0.57, 0.66, 0.63, 0.59, 0.71, 0.79, 0.69, 0.66, 0.66, 0.55, 0.38, 0.36, 0.56, 0.78, 0.82, 0.66, 0.55, 0.67, 0.81, 0.84, 0.86, 0.77, 0.61, 0.66, 0.82, 0.83, 0.72, 0.61, 0.55, 0.54, 0.63, 0.74, 0.69, 0.57, 0.43, 0.37, 0.49, 0.73, 0.82, 0.71, 0.62, 0.61, 0.66, 0.75, 0.83, 0.87, 0.86, 0.68, 0.46, 0.45, 0.68, 0.81, 0.72, 0.66, 0.65, 0.59, 0.64, 0.78, 0.78, 0.67, 0.48, 0.26, 0.22, 0.34, 0.49, 0.66, 0.74, 0.64, 0.6, 0.68, 0.77, 0.81, 0.84, 0.85, 0.73, 0.62, 0.57, 0.52, 0.57, 0.69, 0.68, 0.54, 0.56, 0.75, 0.73, 0.63, 0.58, 0.53, 0.54, 0.67, 0.72, 0.59, 0.54, 0.55, 0.61, 0.72, 0.8, 0.82, 0.82, 0.75, 0.57, 0.47, 0.65, 0.82, 0.73, 0.63, 0.61, 0.58, 0.63, 0.77, 0.79, 0.71, 0.68, 0.65, 0.6, 0.56, 0.54, 0.62, 0.76, 0.67, 0.48, 0.51, 0.69, 0.83, 0.89, 0.86, 0.71, 0.6, 0.59, 0.59, 0.64, 0.66, 0.6, 0.55, 0.63, 0.75, 0.65, 0.46, 0.4, 0.41, 0.5, 0.62, 0.7, 0.69, 0.65, 0.6, 0.57, 0.57, 0.59, 0.57, 0.53, 0.51, 0.51, 0.49, 0.44, 0.45, 0.44, 0.39, 0.33, 0.36, 0.44, 0.46, 0.43, 0.45, 0.48, 0.47, 0.44, 0.41, 0.4, 0.41, 0.39, 0.39, 0.38, 0.35, 0.33, 0.31, 0.3, 0.29, 0.27, 0.26, 0.23, 0.2, 0.19, 0.18, 0.17, 0.17, 0.17, 0.16, 0.15, 0.15, 0.14, 0.13, 0.12, 0.11, 0.11, 0.1, 0.1, 0.1, 0.09, 0.08, 0.08, 0.11, 0.15, 0.18, 0.17, 0.17, 0.16, 0.15, 0.15, 0.15, 0.14, 0.14, 0.13, 0.12, 0.12, 0.11, 0.11, 0.11, 0.1, 0.09, 0.09, 0.09, 0.09, 0.09, 0.08, 0.08, 0.08, 0.09, 0.1, 0.09, 0.09, 0.09, 0.09, 0.08, 0.07, 0.06, 0.06, 0.06, 0.05, 0.05, 0.05, 0.05, 0.05, 0.04, 0.03, 0.03, 0.04, 0.04, 0.03, 0.03, 0.03, 0.04, 0.03, 0.02, 0.02, 0.02, 0.03, 0.04, 0.05, 0.04, 0.04, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
const wCanvas = $("waveCanvas");
const wCtx = wCanvas.getContext("2d");
const BARS = 54;

/* heart outline -> top/bottom of every bar in the middle of the wave */
const heartCols = (() => {
  const cols = Array.from({ length: BARS }, () => ({ top: Infinity, bot: -Infinity }));
  const zone = 0.42;                                   // heart takes the middle 42% of the width
  for (let t = 0; t < Math.PI * 2; t += 0.004) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const pos = 0.5 + (x / 17) * (zone / 2);
    const i = Math.round(pos * BARS - 0.5);
    if (i < 0 || i >= BARS) continue;
    cols[i].top = Math.min(cols[i].top, -y);           // screen y grows downward
    cols[i].bot = Math.max(cols[i].bot, -y);
  }
  return cols.map(c => (c.top === Infinity ? null : { top: c.top / 17, bot: c.bot / 17 }));
})();

function ampAt(t) {
  const f = Math.max(0, t) * 10, i = Math.floor(f), k = f - i;
  const a = AMP[Math.min(i, AMP.length - 1)] || 0, b = AMP[Math.min(i + 1, AMP.length - 1)] || 0;
  return a + (b - a) * k;
}

function sizeWave() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = wCanvas.clientWidth, h = wCanvas.clientHeight;
  if (!w || !h) return false;
  if (wCanvas.width !== Math.round(w * dpr)) { wCanvas.width = Math.round(w * dpr); wCanvas.height = Math.round(h * dpr); }
  wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return true;
}

function drawWave() {
  if (!sizeWave()) return;
  const w = wCanvas.clientWidth, h = wCanvas.clientHeight, mid = h / 2;
  const dur = song.duration || 45, now = song.currentTime || 0;
  const live = song.paused ? 0.35 : ampAt(now);        // current loudness
  const prog = now / dur;
  const slot = w / BARS, bw = Math.max(2.4, slot * 0.46);
  wCtx.clearRect(0, 0, w, h);

  for (let i = 0; i < BARS; i++) {
    const x = (i + 0.5) / BARS;
    const bar = ampAt(x * dur);
    let top, bot;
    const hc = heartCols[i];
    if (hc) {                                          // heart in the middle
      const boost = 0.86 + live * 0.3;
      top = mid + hc.top * (h * 0.46) * boost - h * 0.04;
      bot = mid + hc.bot * (h * 0.46) * boost - h * 0.04;
    } else {                                           // little bars at the sides follow the song
      const half = (0.07 + bar * 0.2 + (song.paused ? 0 : live * 0.07)) * h * (0.55 + 0.45 * Math.sin(x * 40) ** 2);
      top = mid - half; bot = mid + half;
    }
    const played = x <= prog;
    wCtx.fillStyle = played ? "#ffffff" : "rgba(255,255,255,.62)";
    const bx = i * slot + (slot - bw) / 2, bh = Math.max(bw, bot - top), r = bw / 2;
    wCtx.beginPath();
    if (wCtx.roundRect) wCtx.roundRect(bx, top, bw, bh, r); else wCtx.rect(bx, top, bw, bh);
    wCtx.fill();
  }
  /* thin playhead */
  if (prog > 0 && prog < 1) {
    wCtx.fillStyle = "rgba(255,255,255,.95)";
    wCtx.fillRect(prog * w - 1, mid - h * 0.5, 2, h);
  }
}
let waveRaf = null;
function waveLoop() { drawWave(); waveRaf = song.paused ? null : requestAnimationFrame(waveLoop); }
song.addEventListener("playing", () => { if (!waveRaf) waveLoop(); });
["pause", "ended", "seeked", "timeupdate"].forEach(ev => song.addEventListener(ev, () => { if (song.paused) drawWave(); }));
window.addEventListener("resize", drawWave);
if (window.ResizeObserver) new ResizeObserver(drawWave).observe(wCanvas);
/* tap / drag the wave to jump inside the song */
function seekFromEvent(e) {
  if (!song.duration) return;
  const r = wCanvas.getBoundingClientRect();
  song.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * song.duration;
  drawWave();
}
wCanvas.addEventListener("pointerdown", e => { seekFromEvent(e); wCanvas.setPointerCapture(e.pointerId); wCanvas.onpointermove = seekFromEvent; });
wCanvas.addEventListener("pointerup", () => { wCanvas.onpointermove = null; });

/* =====================================================================
   2) THE BIRTHDAY SITE (your original features, kept)
   ===================================================================== */
const hero = $("hero");
const letterSection = $("letterSection");
const giftSection = $("giftSection");
const cakeSection = $("cakeSection");

// Secret envelope
$("openLetter").addEventListener("click", () => {
  $("envelope").classList.add("open");
  createHearts(12);
  setTimeout(() => {
    hero.classList.add("hidden");
    letterSection.classList.remove("hidden");
    letterSection.scrollIntoView({ behavior: "smooth" });
    startLetterChat();
  }, 500);
});

// Reveal gift
$("showGift").addEventListener("click", () => {
  giftSection.classList.remove("hidden");
  giftSection.scrollIntoView({ behavior: "smooth" });
});

// Open gift box
$("unwrap").addEventListener("click", () => {
  $("giftBox").classList.add("open");
  $("giftMessage").classList.remove("hidden");
  $("unwrap").textContent = "Gift Opened ❤️";
  $("unwrap").disabled = true;
  createHearts(30);
  confetti(130);
  sfx.open();
  setTimeout(() => {
    cakeSection.classList.remove("hidden");
    cakeSection.scrollIntoView({ behavior: "smooth" });
  }, 1400);
});

// Birthday candle
$("blowCandle").addEventListener("click", () => {
  $("flame").classList.add("off");
  $("candleSmoke").classList.add("show");
  $("candleMessage").textContent = "May all your beautiful wishes come true, Atika! ❤️";
  $("blowCandle").textContent = "Wish Made ✨";
  $("blowCandle").disabled = true;
  createHearts(40);
  confetti(170);
  showToast("Your wish has been sent with love! 💗");
});

// Countdown to 13 December 2026 (then to the next 13 December)
let prevWaiting = null;
function celebrateNow() { fireworks(9000); confetti(200); sfx.open(); $("bdayPop").hidden = false; }
function updateCountdown() {
  const now = new Date();
  const target = new Date(2026, 11, 13, 0, 0, 0);
  const endOfDay = new Date(2026, 11, 14, 0, 0, 0);
  let next = target;
  let birthdayToday = false;

  if (now >= endOfDay) {
    next = new Date(now.getFullYear() + (now >= new Date(now.getFullYear(), 11, 14) ? 1 : 0), 11, 13);
  } else if (now >= target) {
    birthdayToday = true;
  }

  const diff = birthdayToday ? 0 : Math.max(0, next - now);
  $("days").textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
  $("hours").textContent = String(Math.floor(diff / 3600000) % 24).padStart(2, "0");
  $("minutes").textContent = String(Math.floor(diff / 60000) % 60).padStart(2, "0");
  $("seconds").textContent = String(Math.floor(diff / 1000) % 60).padStart(2, "0");

  if (prevWaiting === true && birthdayToday && !document.body.classList.contains("locked")) celebrateNow();
  prevWaiting = !birthdayToday;
  const title = $("countTitle");
  const note = $("countNote");
  if (birthdayToday) {
    title.innerHTML = "It's <span>Atika's Day!</span> 🎂";
    note.textContent = "Happy Birthday, Atika! Today is all yours ♡";
  } else {
    title.innerHTML = "Counting Down To <span>Atika's Day</span>";
    note.textContent = "Until " + next.getDate() + " December " + next.getFullYear() + " ♡";
  }
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Floating hearts and flower sparkles (start after unlock)
function createHeart() {
  const heart = document.createElement("div");
  heart.className = "float-heart";
  const decorations = ["♥", "♡", "💗", "🌸", "✦", "✨", "🌷"];
  heart.textContent = decorations[Math.floor(Math.random() * decorations.length)];
  heart.style.left = Math.random() * 100 + "vw";
  heart.style.fontSize = (12 + Math.random() * 20) + "px";
  heart.style.animationDuration = (4 + Math.random() * 4) + "s";
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 8000);
}
function createHearts(amount) {
  for (let i = 0; i < amount; i++) setTimeout(createHeart, i * 100);
}
let siteHeartTimer = null;
function startSiteHearts() {
  if (siteHeartTimer || reduceMotion) return;
  siteHeartTimer = setInterval(createHeart, 1100);
}


// Back-to-top shortcut
const topBtn = $("topBtn");
window.addEventListener("scroll", () => {
  topBtn.classList.toggle("visible", window.scrollY > 450);
}, { passive: true });
topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


/* Memories gallery: tap a picture to see it bigger */
const lightbox = $("lightbox");
document.querySelectorAll(".polaroid").forEach(card => {
  card.addEventListener("click", () => {
    const img = card.querySelector("img");
    $("lbImg").src = img.currentSrc || img.src;
    $("lbImg").alt = img.alt;
    $("lbCap").textContent = card.querySelector("figcaption").textContent;
    lightbox.hidden = false;
    sfx.pop();
  });
});
function closeLightbox() { lightbox.hidden = true; }
$("lbClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLightbox(); });

$("hintBtn").addEventListener("click", () => {
  $("hintText").textContent = HINT_TEXT;
  $("hintText").hidden = false;
  $("hintBtn").hidden = true;
  sfx.pop();
  pins[0].focus({ preventScroll: true });
});


/* =====================================================================
   ROUND 3 FEATURES
   ===================================================================== */
const fmtTime = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

/* ---------- confetti ---------- */
const cvs = $("confetti"), cx = cvs.getContext("2d");
let bits = [], confettiRaf = null;
function sizeConfetti() { cvs.width = innerWidth; cvs.height = innerHeight; }
sizeConfetti(); addEventListener("resize", sizeConfetti);
function confetti(count = 120, x = innerWidth / 2, y = innerHeight * 0.38) {
  if (reduceMotion) count = Math.round(count / 4);
  const colors = ["#ff7eb6", "#ffb3d6", "#c69be7", "#ffd86b", "#8fd8ff", "#ffffff", "#ff9a9a"];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, g: .22 + Math.random() * .08, s: 5 + Math.random() * 7,
      r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: colors[i % colors.length], heart: Math.random() < .25, life: 0 });
  }
  if (!confettiRaf) confettiRaf = requestAnimationFrame(tickConfetti);
}
let sparks = [];
function burst(x, y, hue) {
  const n = 46 + Math.floor(Math.random() * 20);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n, v = 2 + Math.random() * 4.4;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 60 + Math.random() * 30, h: hue + Math.random() * 30 - 15 });
  }
  if (!confettiRaf) confettiRaf = requestAnimationFrame(tickConfetti);
}
let fireTimer = null;
function fireworks(ms = 6000) {
  clearInterval(fireTimer);
  const hues = [330, 280, 45, 200, 350, 310];
  const shoot = () => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.12 + Math.random() * 0.4), hues[Math.floor(Math.random() * hues.length)]);
  shoot();
  if (!reduceMotion) { fireTimer = setInterval(shoot, 520); setTimeout(() => clearInterval(fireTimer), ms); }
  [0, 250, 520].forEach(t => setTimeout(() => sfx.pop(), t));
}
function tickConfetti() {
  cx.clearRect(0, 0, cvs.width, cvs.height);
  bits = bits.filter(b => b.y < cvs.height + 30 && b.life < 220);
  for (const b of bits) {
    b.life++; b.vy += b.g; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.globalAlpha = Math.max(0, 1 - b.life / 220);
    if (b.heart) { cx.font = b.s * 2 + "px serif"; cx.fillText("♥", -b.s, b.s); } else cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    cx.restore();
  }
  sparks = sparks.filter(s => s.life < s.max);
  for (const s of sparks) {
    s.life++; s.vy += .05; s.vx *= .985; s.vy *= .985; s.x += s.vx; s.y += s.vy;
    cx.globalAlpha = Math.max(0, 1 - s.life / s.max);
    cx.fillStyle = "hsl(" + s.h + ",95%,68%)"; cx.beginPath(); cx.arc(s.x, s.y, 2.2, 0, 7); cx.fill();
  }
  cx.globalAlpha = 1;
  confettiRaf = (bits.length || sparks.length) ? requestAnimationFrame(tickConfetti) : null;
  if (!bits.length && !sparks.length) cx.clearRect(0, 0, cvs.width, cvs.height);
}

/* ---------- sparkle trail ---------- */
let lastTrail = 0;
function trailAt(x, y) {
  const now = performance.now();
  if (now - lastTrail < 55 || document.body.classList.contains("locked") || reduceMotion) return;
  lastTrail = now;
  const s = document.createElement("span");
  s.className = "trail"; s.textContent = ["✦", "♡", "✧", "♥"][Math.floor(Math.random() * 4)];
  s.style.left = x + "px"; s.style.top = y + "px"; s.style.fontSize = 10 + Math.random() * 12 + "px";
  s.style.setProperty("--tx", (Math.random() * 30 - 15) + "px");
  document.body.appendChild(s); setTimeout(() => s.remove(), 900);
}
document.addEventListener("pointermove", e => { if (e.pointerType === "mouse") trailAt(e.clientX, e.clientY); });
document.addEventListener("touchmove", e => { const t = e.touches[0]; if (t) trailAt(t.clientX, t.clientY); }, { passive: true });

/* ---------- chat-style love letter ---------- */
let chatStarted = false;
function startLetterChat() {
  if (chatStarted) return; chatStarted = true;
  const card = $("letterCard");
  const items = [...card.querySelectorAll(":scope > p, :scope > .final-message")];
  if (reduceMotion || !items.length) { $("showGift").classList.remove("hidden"); return; }
  items.forEach(el => el.classList.add("chat-item"));
  card.classList.add("chat-mode");
  $("showGift").classList.add("hidden");
  const skip = $("skipChat"); skip.hidden = false;
  let i = 0, stopped = false, timer = null;
  const typing = document.createElement("div");
  typing.className = "typing"; typing.setAttribute("aria-label", "Jimmat is typing");
  typing.innerHTML = "<i></i><i></i><i></i>";
  function finish() {
    stopped = true; clearTimeout(timer); typing.remove();
    items.forEach(el => el.classList.add("show"));
    skip.hidden = true; $("showGift").classList.remove("hidden");
  }
  function next() {
    if (stopped) return;
    if (i >= items.length) { finish(); return; }
    const el = items[i];
    el.before(typing);
    typing.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const wait = Math.min(1700, 650 + (el.textContent.length || 20) * 11);
    timer = setTimeout(() => {
      typing.remove(); el.classList.add("show"); sfx.pop(); i++;
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      timer = setTimeout(next, 420);
    }, wait);
  }
  skip.addEventListener("click", finish);
  next();
}

/* ---------- photo slideshow ---------- */
function setupSlideshow() {
  const box = $("slideshow"), wrap = $("slides"), dots = $("ssDots");
  if (!box || wrap.children.length) return;
  SLIDES.forEach((s, k) => {
    const d = document.createElement("div"); d.className = "slide";
    const im = document.createElement("img"); im.src = s.src; im.alt = s.alt || ""; if (k > 1) im.loading = "lazy";
    d.appendChild(im); wrap.appendChild(d);
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Picture " + (k + 1));
    b.addEventListener("click", () => { go(k); restart(); }); dots.appendChild(b);
  });
  const slides = [...wrap.children], dotEls = [...dots.children];
  let cur = -1, timer = null, paused = reduceMotion, visible = false;
  function go(k) {
    k = (k + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle("on", j === k));
    dotEls.forEach((d, j) => d.classList.toggle("on", j === k));
    $("ssCap").textContent = SLIDES[k].cap; cur = k;
  }
  function restart() { clearInterval(timer); if (!paused && visible) timer = setInterval(() => go(cur + 1), 4600); }
  $("ssPrev").addEventListener("click", () => { go(cur - 1); restart(); });
  $("ssNext").addEventListener("click", () => { go(cur + 1); restart(); });
  $("ssPause").addEventListener("click", () => { paused = !paused; $("ssPause").textContent = paused ? "▶" : "❚❚"; $("ssPause").setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow"); restart(); });
  let sx = 0;
  box.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); } });
  go(0);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; restart(); }, { threshold: 0.35 }).observe(box);
}

/* ---------- ten reasons ---------- */
function setupReasons() {
  let k = -1;
  const card = $("reasonCard");
  function next() {
    k = (k + 1) % REASONS.length;
    $("reasonText").textContent = REASONS[k];
    $("reasonNum").textContent = (k + 1) + " / " + REASONS.length;
    card.classList.remove("flip"); void card.offsetWidth; card.classList.add("flip");
    sfx.pop();
    if (k === REASONS.length - 1) { const r = card.getBoundingClientRect(); confetti(60, r.left + r.width / 2, r.top + r.height / 2); }
  }
  card.addEventListener("click", next);
  card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } });
  $("nextReason").addEventListener("click", next);
}

/* ---------- timeline reveal ---------- */
function setupTimeline() {
  const items = [...document.querySelectorAll(".tl-item")];
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.style.transitionDelay = (items.indexOf(e.target) % 3) * 90 + "ms"; e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.25 });
  items.forEach(el => io.observe(el));
}

/* ---------- scratch card ---------- */
function setupScratch() {
  const c = $("scratchCanvas"), wrap = $("scratchWrap");
  $("scratchText").textContent = SCRATCH_TEXT;
  const w = wrap.clientWidth, h = wrap.clientHeight; if (!w) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext("2d"); g.scale(dpr, dpr);
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#f7a8cf"); grad.addColorStop(.5, "#d6b4f0"); grad.addColorStop(1, "#f4c0dc");
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,.55)";
  for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.2 + .4, 0, 7); g.fill(); }
  g.fillStyle = "#fff"; g.font = "700 28px 'Dancing Script', cursive"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "rgba(160,60,140,.5)"; g.shadowBlur = 8; g.fillText("Scratch here ✨", w / 2, h / 2); g.shadowBlur = 0;
  let drawing = false, moves = 0, done = false;
  function pos(e) { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function scratch(e) {
    if (!drawing || done) return;
    const [x, y] = pos(e);
    g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill();
    if (++moves % 8 === 0) check();
  }
  function check() {
    const d = g.getImageData(0, 0, c.width, c.height).data; let clear = 0, n = 0;
    for (let i = 3; i < d.length; i += 64) { n++; if (d[i] < 40) clear++; }
    if (clear / n > .5) reveal();
  }
  function reveal() {
    if (done) return; done = true; c.classList.add("done");
    const r = wrap.getBoundingClientRect(); confetti(110, r.left + r.width / 2, r.top + r.height / 2); sfx.open();
    $("scratchHint").textContent = "Surprise! 💗";
  }
  c.addEventListener("pointerdown", e => { drawing = true; c.setPointerCapture(e.pointerId); scratch(e); sfx.pop(); });
  c.addEventListener("pointermove", scratch);
  c.addEventListener("pointerup", () => { drawing = false; check(); });
  c.addEventListener("pointercancel", () => { drawing = false; });
}

/* ---------- balloon pop ---------- */
function setupBalloons() {
  const field = $("balloonField"), line = $("wishLine"), count = $("wishCount"), reset = $("balloonReset");
  const colors = ["#ff8fbf", "#c9a0f0", "#ffb36b", "#7fd1f0", "#ff7e9a", "#a9e08a", "#ffd86b"];
  let found = 0;
  function build() {
    field.innerHTML = ""; found = 0; reset.hidden = true;
    line.textContent = "Tap a balloon to find a wish ♡"; count.textContent = "0 / " + WISHES.length + " wishes found";
    WISHES.forEach((w, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "balloon"; b.setAttribute("aria-label", "Balloon " + (i + 1));
      b.style.left = (4 + i * (86 / WISHES.length)) + "%";
      b.style.bottom = 52 + (i % 3) * 38 + "px";
      b.style.background = "radial-gradient(ellipse at 30% 23%, rgba(255,255,255,.98) 0 5%, rgba(255,255,255,.42) 13%, transparent 31%), radial-gradient(ellipse at 70% 78%, rgba(35,20,50,.25), transparent 52%), " + colors[i % colors.length];
      b.style.animationDelay = -(i * .7) + "s"; b.style.animationDuration = 3.6 + (i % 4) * .5 + "s";
      b.addEventListener("click", () => {
        const r = b.getBoundingClientRect();
        b.classList.add("pop"); sfx.pop(); confetti(26, r.left + r.width / 2, r.top + r.height / 2);
        line.textContent = w; found++; count.textContent = found + " / " + WISHES.length + " wishes found";
        setTimeout(() => b.remove(), 320);
        if (found === WISHES.length) { setTimeout(() => { line.textContent = "All wishes found! May every one come true 🎉"; confetti(180); sfx.open(); reset.hidden = false; }, 900); }
      });
      field.appendChild(b);
    });
  }
  reset.addEventListener("click", build);
  build();
}

/* ---------- voice note (shows only if assets/voice-note.mp3 exists) ---------- */
function setupVoice() {
  const v = new Audio(); v.preload = "metadata";
  const card = $("voiceCard"); let resumeSong = false;
  v.addEventListener("loadedmetadata", () => { $("voiceSection").hidden = false; $("voiceTime").textContent = fmtTime(v.duration); });
  v.addEventListener("timeupdate", () => { if (v.duration) { $("voiceFill").style.width = v.currentTime / v.duration * 100 + "%"; $("voiceTime").textContent = fmtTime(v.currentTime); } });
  v.addEventListener("play", () => { card.classList.add("is-playing"); if (!song.paused) { resumeSong = true; song.pause(); } });
  const stop = () => { card.classList.remove("is-playing"); if (resumeSong) { resumeSong = false; playSong(); } };
  v.addEventListener("pause", stop); v.addEventListener("ended", () => { v.currentTime = 0; stop(); });
  $("voicePlay").addEventListener("click", () => { if (v.paused) v.play().catch(() => {}); else v.pause(); });
  $("voiceBar").addEventListener("click", e => { if (!v.duration) return; const r = e.currentTarget.getBoundingClientRect(); v.currentTime = (e.clientX - r.left) / r.width * v.duration; });
  v.src = "assets/voice-note.mp3";
}

/* ---------- birthday-day pop-up (13 December 2026, or add ?birthday=1 to the link to preview) ---------- */
function maybeBirthdayPop() {
  const n = new Date();
  const today = n.getFullYear() === 2026 && n.getMonth() === 11 && n.getDate() === 13;
  if (!today && !/[?&]birthday=1/.test(location.search)) return;
  setTimeout(() => { $("bdayPop").hidden = false; confetti(220); fireworks(6000); sfx.open(); }, 1500);
}
$("bdayClose").addEventListener("click", () => { $("bdayPop").hidden = true; confetti(90); });

/* ---------- night mode ---------- */
$("nightBtn").addEventListener("click", () => {
  const on = document.body.classList.toggle("night");
  $("nightBtn").textContent = on ? "☀️" : "🌙";
  $("nightBtn").setAttribute("aria-label", on ? "Switch to day mode" : "Switch to night mode");
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = on ? "#150f2c" : "#f3cdea";
  sfx.pop();
});

/* ---------- note modal (open-when letters, coupons, easter egg) ---------- */
function openNote(title, text, img) {
  $("noteTitle").textContent = title; $("noteText").textContent = text;
  $("noteImg").src = "assets/stickers/" + (img || "envelope") + ".webp";
  $("noteModal").hidden = false; sfx.open();
}
$("noteClose").addEventListener("click", () => { $("noteModal").hidden = true; });
$("noteModal").addEventListener("click", e => { if (e.target === $("noteModal")) $("noteModal").hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape") { $("noteModal").hidden = true; $("hugPop").hidden = true; } });

function whatsappUrl(text) {
  const num = (WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return "https://wa.me/" + num + "?text=" + encodeURIComponent(text);
}

/* ---------- open-when letters ---------- */
function setupOpenWhen() {
  const grid = $("envelopeGrid"); if (grid.children.length) return;
  OPEN_WHEN.forEach(o => {
    const b = document.createElement("button"); b.type = "button"; b.className = "env-card";
    b.innerHTML = '<img src="assets/stickers/envelope.webp" alt=""><b></b>'; b.querySelector("b").textContent = o.emoji + " " + o.title;
    b.addEventListener("click", () => { b.classList.add("read"); openNote(o.title, o.text, "envelope"); });
    grid.appendChild(b);
  });
}

/* ---------- coupon book (remembers redeemed coupons on this device) ---------- */
function setupCoupons() {
  const wrap = $("coupons"); if (wrap.children.length) return;
  let done = []; try { done = JSON.parse(localStorage.getItem("atika-coupons") || "[]"); } catch (e) {}
  COUPONS.forEach((c, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "coupon" + (done.includes(i) ? " redeemed" : "");
    b.innerHTML = '<span class="c-emoji"></span><span><b></b><small></small></span><span class="stamp">REDEEMED</span>';
    b.querySelector(".c-emoji").textContent = c.emoji; b.querySelector("b").textContent = c.title; b.querySelector("small").textContent = c.note;
    b.addEventListener("click", () => {
      if (!b.classList.contains("redeemed")) {
        b.classList.add("redeemed"); done.push(i); try { localStorage.setItem("atika-coupons", JSON.stringify(done)); } catch (e) {}
        const r = b.getBoundingClientRect(); confetti(70, r.left + r.width / 2, r.top + r.height / 2); sfx.open();
      }
      const msg = "I'm redeeming my coupon: " + c.title + " " + c.emoji + " 💗";
      if (confirm("Coupon redeemed! 🎟️\nSend it to Jimmat on WhatsApp now?")) window.open(whatsappUrl(msg), "_blank", "noopener");
    });
    wrap.appendChild(b);
  });
}

/* ---------- reply, hug, fireworks, logo easter egg ---------- */
function setupFinale() {
  $("replyBtn").addEventListener("click", () => { sfx.pop(); window.open(whatsappUrl(REPLY_TEXT), "_blank", "noopener"); });
  $("fireBtn").addEventListener("click", () => { fireworks(7000); confetti(120); });
  $("hugBtn").addEventListener("click", () => {
    const pop = $("hugPop"); pop.hidden = false; sfx.open(); createHearts(26); confetti(60);
    clearTimeout(pop._t); pop._t = setTimeout(() => { pop.hidden = true; }, 3600);
  });
  $("hugPop").addEventListener("click", () => { $("hugPop").hidden = true; });
  let taps = 0, tapTimer = null; const logo = document.querySelector(".logo");
  logo.addEventListener("click", () => {
    taps++; clearTimeout(tapTimer); tapTimer = setTimeout(() => { taps = 0; }, 1800);
    if (taps >= 5) { taps = 0; confetti(80); openNote(EASTER_EGG.title, EASTER_EGG.text, "pixel-cats"); }
  });
}

/* ---------- start everything once the site is unlocked ---------- */
let extrasReady = false;
function initSiteExtras() {
  if (extrasReady) return; extrasReady = true;
  setupSlideshow(); setupReasons(); setupTimeline(); setupScratch(); setupBalloons(); setupOpenWhen(); setupVoice(); setupFinale(); setupAmbientParticles(); setupTypewriter(); setupFinalSurprise(); setupTeddyWish();
  maybeBirthdayPop();
}


/* ---------- ambient floating hearts and petals ---------- */
function setupAmbientParticles() {
  const host = $("ambientParticles"); if (!host || host.children.length) return;
  const symbols = ["♡", "♥", "🌸", "✿", "💗"];
  for (let i = 0; i < 22; i++) {
    const p = document.createElement("span");
    p.className = "ambient-particle";
    p.textContent = symbols[i % symbols.length];
    p.style.setProperty("--x", (Math.random() * 100) + "%");
    p.style.setProperty("--size", (12 + Math.random() * 15) + "px");
    p.style.setProperty("--duration", (13 + Math.random() * 13) + "s");
    p.style.setProperty("--delay", (-Math.random() * 24) + "s");
    p.style.setProperty("--drift", ((Math.random() - .5) * 150) + "px");
    p.style.setProperty("--opacity", (.18 + Math.random() * .3).toFixed(2));
    host.appendChild(p);
  }
}

/* ---------- typewriter birthday message ---------- */
function setupTypewriter() {
  const section = $("typewriterSection"), target = $("typewriterText");
  if (!section || !target || section.dataset.ready) return;
  section.dataset.ready = "1";
  const message = "I may not always find the perfect words, but I truly hope you know how much happiness you deserve. May your days be filled with little surprises, genuine laughter, beautiful dreams and people who make you feel loved. Keep being your lovely self, Atika. Happy Birthday! ♡";
  let started = false, index = 0;
  const begin = () => {
    if (started) return; started = true;
    const type = () => {
      if (index >= message.length) return;
      target.textContent += message.charAt(index++);
      setTimeout(type, message.charAt(index - 1) === "." ? 260 : 34);
    };
    type();
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { begin(); observer.disconnect(); }
    }, { threshold: .25 });
    observer.observe(section);
  } else begin();
}

/* ---------- interactive teddy birthday replies ---------- */
function setupTeddyWish() {
  const button = $("teddyButton");
  const speech = $("teddySpeech");
  const caption = document.querySelector(".teddy-caption");
  if (!button || !speech || button.dataset.ready === "1") return;
  button.dataset.ready = "1";
  speech.setAttribute("role", "status");
  speech.setAttribute("aria-live", "polite");

  const replies = [
    "Happy Birthday, Atika! You are special. 💗",
    "Sending you the biggest teddy hug! 🧸💕",
    "Keep smiling, birthday princess! 🌸",
    "May all your sweetest wishes come true! ✨",
    "You deserve all the happiness in the world. 💖",
    "A little teddy reminder: you are loved! 🧸"
  ];
  let index = 0;
  const reply = () => {
    index = (index + 1) % replies.length;
    speech.textContent = replies[index];
    if (caption) caption.textContent = "Tap for another wish ♡";
    button.classList.remove("teddy-bounce");
    void button.offsetWidth;
    button.classList.add("teddy-bounce");
    if (typeof sfx !== "undefined" && sfx && typeof sfx.pop === "function") sfx.pop();
  };
  button.addEventListener("click", reply);
  button.addEventListener("animationend", () => button.classList.remove("teddy-bounce"));
}

/* ---------- final full-screen surprise ---------- */
function setupFinalSurprise() {
  const modal = $("finalSurprise");
  const close = () => { modal.hidden = true; };
  $("finalSurpriseBtn").addEventListener("click", () => {
    modal.hidden = false; confetti(150); createHearts(35); sfx.open();
  });
  $("finalSurpriseClose").addEventListener("click", close);
  $("finalSurpriseDone").addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
}

/* Extend Escape key to close the final surprise overlay */
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("finalSurprise")) $("finalSurprise").hidden = true;
});


