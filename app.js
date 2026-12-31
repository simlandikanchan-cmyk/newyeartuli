/* ==========================================================================
   Happy New Year, My Love · interaction & atmosphere
   Native web platform only: Canvas 2D, Web Audio API, View Transitions API,
   Web Animations API, IntersectionObserver, Web Share API, localStorage.
   ========================================================================== */

/* ✏️  Personalize these three lines to make it unmistakably theirs */
const PERSONALIZE = {
  to: "Tuli",
  from: "With warmth, care and a rose just for you. 🌹",
  year: "2027",
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(pointer: fine)");

/* ── Apply personalization ──────────────────────────────────────────────── */
document.querySelectorAll("[data-personalize]").forEach((el) => {
  const key = el.dataset.personalize;
  if (PERSONALIZE[key]) el.textContent = PERSONALIZE[key];
});
document.title = `Happy New Year, ${PERSONALIZE.to} · ${PERSONALIZE.year}`;

/* ── Small utilities ────────────────────────────────────────────────────── */
const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ══════════════════════════════════════════════════════════════════════════
   1 · SOUNDSCAPE — a gentle, synthesized music-box (no audio files needed)
   ══════════════════════════════════════════════════════════════════════════ */
class Soundscape {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.delay = null;
    this.playing = false;
    this.timer = null;
    this.step = 0;
    // D major pentatonic — warm, tender, never dissonant
    this.scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0];
    this.melody = [0, 2, 4, 5, 4, 2, 3, 5, 7, 5, 4, 2, 1, 3, 4, 2];
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.ctx.destination);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2600;
    filter.connect(this.master);

    this.bus = filter;

    // Soft ping-pong-ish echo for a music-box shimmer
    this.delay = this.ctx.createDelay(1.0);
    this.delay.delayTime.value = 0.34;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.28;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.22;
    this.delay.connect(feedback);
    feedback.connect(this.delay);
    this.delay.connect(wet);
    wet.connect(filter);
    filter.connect(this.delay);
    return true;
  }

  note(freq, { duration = 1.9, volume = 0.13, type = "triangle", at = 0 } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2.002, t);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.16;

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.bus);
    gain.connect(this.delay);

    osc.start(t);
    overtone.start(t);
    osc.stop(t + duration + 0.05);
    overtone.stop(t + duration + 0.05);
  }

  chime(seed = 0) {
    if (!this.playing && !this.ctx) return;
    if (!this.ensure()) return;
    const base = this.scale[(seed + 4) % this.scale.length];
    this.note(base, { volume: 0.08, duration: 1.3 });
    this.note(base * 1.5, { volume: 0.04, duration: 1.6, at: 0.07 });
  }

  celebrateChord() {
    if (!this.ensure()) return;
    [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
      this.note(f, { volume: 0.09, duration: 2.8, type: i % 2 ? "sine" : "triangle", at: i * 0.09 });
    });
  }

  tick() {
    if (!this.playing) return;
    const idx = this.melody[this.step % this.melody.length];
    const freq = this.scale[idx];
    this.note(freq, { volume: 0.095, duration: 2.2 });
    if (this.step % 4 === 0) {
      this.note(this.scale[0] / 2, { volume: 0.055, duration: 3.6, type: "sine" });
    }
    if (this.step % 8 === 6) {
      this.note(this.scale[idx + 1] || freq, { volume: 0.045, duration: 1.8, at: 0.28 });
    }
    this.step++;
    this.timer = setTimeout(() => this.tick(), rand(540, 760));
  }

  toggle() {
    if (!this.ensure()) return false;
    this.playing = !this.playing;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), t);
    this.master.gain.exponentialRampToValueAtTime(this.playing ? 0.22 : 0.0001, t + 0.6);

    const btn = $("#soundToggle");
    btn.setAttribute("aria-pressed", String(this.playing));
    btn.setAttribute("aria-label", this.playing ? "Turn off gentle music" : "Turn on gentle music");
    if (this.playing) {
      this.chime(2);
      this.tick();
    } else {
      clearTimeout(this.timer);
    }
    return this.playing;
  }
}
const sound = new Soundscape();
$("#soundToggle").addEventListener("click", () => sound.toggle());

/* ══════════════════════════════════════════════════════════════════════════
   2 · AMBIENT EMBERS (fixed background canvas)
   ══════════════════════════════════════════════════════════════════════════ */
class EmberField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.resize();
    window.addEventListener("resize", () => this.resize());
    if (!reduceMotion.matches) this.start();
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = clamp(Math.round((this.w * this.h) / 26000), 24, 75);
    this.particles = Array.from({ length: count }, () => this.make(true));
  }
  make(anywhere = false) {
    return {
      x: rand(0, this.w),
      y: anywhere ? rand(0, this.h) : this.h + rand(10, 60),
      r: rand(0.6, 2.6),
      vy: rand(-0.28, -0.08),
      vx: rand(-0.12, 0.12),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.008, 0.022),
      alpha: rand(0.15, 0.65),
      hue: rand(28, 46),
    };
  }
  start() {
    if (this.raf) return;
    const loop = () => {
      this.ctx.clearRect(0, 0, this.w, this.h);
      for (const p of this.particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.16;
        p.phase += p.speed;
        if (p.y < -10 || p.x < -20 || p.x > this.w + 20) Object.assign(p, this.make(false));
        const twinkle = 0.6 + Math.sin(p.phase * 2.5) * 0.4;
        const a = p.alpha * twinkle;
        const g = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `hsla(${p.hue}, 85%, 78%, ${a})`);
        g.addColorStop(0.35, `hsla(${p.hue}, 78%, 62%, ${a * 0.35})`);
        g.addColorStop(1, "transparent");
        this.ctx.fillStyle = g;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
}
const embers = new EmberField($("#embers"));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(embers.raf);
    embers.raf = null;
  } else if (!reduceMotion.matches) {
    embers.start();
  }
});

/* ══════════════════════════════════════════════════════════════════════════
   3 · FX ENGINE — fireworks, floating lanterns, heart bursts
   ══════════════════════════════════════════════════════════════════════════ */
class FxEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.items = [];
    this.raf = null;
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  ensureLoop() {
    if (this.raf || reduceMotion.matches) return;
    let last = performance.now();
    const frame = (now) => {
      const dt = clamp((now - last) / 16.67, 0.4, 2.2);
      last = now;
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.items = this.items.filter((p) => this.draw(p, dt));
      if (this.items.length) {
        this.raf = requestAnimationFrame(frame);
      } else {
        this.ctx.clearRect(0, 0, this.w, this.h);
        this.raf = null;
      }
    };
    this.raf = requestAnimationFrame(frame);
  }

  burst(x, y, count = 64, palette = null) {
    if (reduceMotion.matches) return;
    const colors = palette || ["#f7dfb3", "#e8c48a", "#cf7e73", "#ff9c7a", "#fff6e4"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.06, 0.06);
      const speed = rand(1.4, 6.2);
      this.items.push({
        type: "spark",
        x, y,
        px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: rand(0.008, 0.016),
        size: rand(1.1, 2.6),
        color: colors[Math.floor(rand(0, colors.length))],
      });
    }
    // soft expanding halo
    this.items.push({ type: "ring", x, y, r: 6, life: 1, decay: 0.025, color: "#f7dfb3" });
    this.ensureLoop();
  }

  rocket(targetX, targetY) {
    if (reduceMotion.matches) return;
    const startX = targetX + rand(-70, 70);
    this.items.push({
      type: "rocket",
      x: startX, y: this.h + 10,
      px: startX, py: this.h + 10,
      tx: targetX, ty: targetY,
      vx: (targetX - startX) / rand(38, 56),
      vy: -rand(9, 13),
      life: 1,
      trail: [],
    });
    this.ensureLoop();
  }

  firework(targetX = null, targetY = null) {
    if (reduceMotion.matches) return;
    const x = targetX ?? rand(this.w * 0.14, this.w * 0.86);
    const y = targetY ?? rand(this.h * 0.14, this.h * 0.52);
    this.rocket(x, y);
  }

  celebrate() {
    if (reduceMotion.matches) return;
    sound.celebrateChord();
    const total = 11;
    for (let i = 0; i < total; i++) {
      setTimeout(() => {
        this.firework(
          rand(this.w * 0.12, this.w * 0.88),
          rand(this.h * 0.12, this.h * 0.48)
        );
      }, i * 210);
    }
  }

  lantern(wish = "") {
    if (reduceMotion.matches) return;
    this.items.push({
      type: "lantern",
      x: rand(this.w * 0.2, this.w * 0.8),
      y: this.h + 50,
      vx: rand(-0.25, 0.25),
      vy: rand(-1.15, -0.85),
      sway: rand(0, Math.PI * 2),
      w: rand(26, 36),
      h: rand(36, 48),
      life: 1,
      wish,
    });
    this.burst(this.w / 2, this.h * 0.72, 20, ["#f7dfb3", "#e8c48a", "#ffbe7b"]);
    this.ensureLoop();
  }

  heartBurst(x, y) {
    if (reduceMotion.matches) return;
    for (let i = 0; i < 10; i++) {
      this.items.push({
        type: "heart",
        x: x + rand(-16, 16),
        y: y + rand(-8, 8),
        vx: rand(-1.2, 1.2),
        vy: rand(-2.4, -1.2),
        size: rand(7, 14),
        life: 1,
        decay: rand(0.008, 0.014),
        phase: rand(0, Math.PI * 2),
      });
    }
    this.ensureLoop();
  }

  draw(p, dt) {
    const c = this.ctx;
    if (p.type === "spark") {
      p.px = p.x; p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.982;
      p.vy = p.vy * 0.982 + 0.045 * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) return false;
      c.globalAlpha = clamp(p.life, 0, 1);
      c.strokeStyle = p.color;
      c.lineWidth = p.size;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(p.px, p.py);
      c.lineTo(p.x, p.y);
      c.stroke();
      c.fillStyle = "#fff8e8";
      c.beginPath();
      c.arc(p.x, p.y, p.size * 0.55 * p.life, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      return true;
    }

    if (p.type === "ring") {
      p.r += 4.2 * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) return false;
      c.globalAlpha = p.life * 0.35;
      c.strokeStyle = p.color;
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = 1;
      return true;
    }

    if (p.type === "rocket") {
      p.px = p.x; p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.16 * dt;
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 12) p.trail.shift();
      c.strokeStyle = "rgba(247, 223, 179, 0.65)";
      c.lineWidth = 2;
      c.beginPath();
      p.trail.forEach((pt, i) => (i ? c.lineTo(pt.x, pt.y) : c.moveTo(pt.x, pt.y)));
      c.stroke();
      c.fillStyle = "#fff6e4";
      c.beginPath();
      c.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      c.fill();
      if (p.y <= p.ty || p.vy >= -1.2) {
        this.burst(p.x, p.y, Math.round(rand(56, 82)));
        return false;
      }
      return true;
    }

    if (p.type === "lantern") {
      p.sway += 0.025 * dt;
      p.x += (p.vx + Math.sin(p.sway) * 0.38) * dt;
      p.y += p.vy * dt;
      if (p.y < -140) return false;

      // glow
      const glow = c.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.w * 2.6);
      glow.addColorStop(0, "rgba(255, 198, 116, 0.45)");
      glow.addColorStop(0.45, "rgba(232, 130, 72, 0.16)");
      glow.addColorStop(1, "transparent");
      c.fillStyle = glow;
      c.beginPath();
      c.arc(p.x, p.y, p.w * 2.6, 0, Math.PI * 2);
      c.fill();

      // paper body
      const body = c.createLinearGradient(p.x - p.w / 2, p.y, p.x + p.w / 2, p.y);
      body.addColorStop(0, "#a84e2c");
      body.addColorStop(0.5, "#ffcf85");
      body.addColorStop(1, "#9d4426");
      c.fillStyle = body;
      c.beginPath();
      c.moveTo(p.x - p.w * 0.42, p.y - p.h * 0.5);
      c.quadraticCurveTo(p.x, p.y - p.h * 0.62, p.x + p.w * 0.42, p.y - p.h * 0.5);
      c.lineTo(p.x + p.w * 0.34, p.y + p.h * 0.42);
      c.quadraticCurveTo(p.x, p.y + p.h * 0.54, p.x - p.w * 0.34, p.y + p.h * 0.42);
      c.closePath();
      c.fill();

      // flame
      c.fillStyle = "rgba(255, 248, 220, 0.9)";
      c.beginPath();
      c.arc(p.x, p.y + p.h * 0.3, 2.6, 0, Math.PI * 2);
      c.fill();

      if (p.wish && p.y > 70 && p.y < this.h * 0.85) {
        c.save();
        c.globalAlpha = clamp((p.y - 70) / 120, 0, 0.85);
        c.font = 'italic 15px "Cormorant Garamond", Georgia, serif';
        c.textAlign = "center";
        c.fillStyle = "#f7dfb3";
        c.fillText(`“${p.wish}”`, p.x, p.y + p.h * 0.92);
        c.restore();
      }
      return true;
    }

    if (p.type === "heart") {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.02 * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) return false;
      c.save();
      c.globalAlpha = clamp(p.life, 0, 1);
      c.translate(p.x, p.y);
      c.rotate(Math.sin(p.phase + p.life * 6) * 0.25);
      const s = p.size;
      c.fillStyle = "#cf7e73";
      c.beginPath();
      c.moveTo(0, s * 0.35);
      c.bezierCurveTo(-s, -s * 0.35, -s * 0.5, -s, 0, -s * 0.4);
      c.bezierCurveTo(s * 0.5, -s, s, -s * 0.35, 0, s * 0.35);
      c.fill();
      c.restore();
      return true;
    }
    return false;
  }
}
const fx = new FxEngine($("#fx"));

$("#heroSpark").addEventListener("click", () => {
  fx.celebrate();
  sound.chime(4);
});
$("#celebrateBtn").addEventListener("click", () => fx.celebrate());

/* ══════════════════════════════════════════════════════════════════════════
   4 · PRELUDE, REVEALS, NAV, CURSOR
   ══════════════════════════════════════════════════════════════════════════ */
const prelude = $("#prelude");
const ldSmall = $(".ld-small", prelude);
const ldBig = $(".ld-big", prelude);
const ldOpen = $("#preludeOpen");
const ldSkip = $("#preludeSkip");
let preludeDone = false;
let ldTimers = [];

function later(fn, ms) { ldTimers.push(setTimeout(fn, ms)); }
function showLines(show) {
  ldSmall.classList.toggle("show", show);
  ldBig.classList.toggle("show", show);
}
function revealHero(withMusic = false) {
  if (preludeDone) return;
  preludeDone = true;
  ldTimers.forEach(clearTimeout);
  document.documentElement.classList.remove("ld-lock");
  document.body.classList.add("is-revealed");
  prelude.classList.add("is-lifting");
  setTimeout(() => prelude.remove(), 1300);
  window.dispatchEvent(new CustomEvent("loader:open"));
  if (withMusic && !sound.playing) sound.toggle();
}

if (reduceMotion.matches) {
  prelude.remove();
  document.body.classList.add("is-revealed");
} else {
  document.documentElement.classList.add("ld-lock");
  requestAnimationFrame(() => prelude.classList.add("is-running"));

  // ✏️ The opening screen, one line at a time
  const steps = [
    ["for Tuli", "Some moments are too special to fit into an ordinary New Year wish..."],
    ["so", "So, I made a little something for you."],
    ["a little something", "A little surprise, a few memories, and some words from my heart."],
    ["before we begin", "Ready, Tuli?"],
  ];
  const hold = 1800;
  const gap = 300;
  let i = 0;

  function next() {
    if (i >= steps.length) {
      ldOpen.classList.add("show");
      ldOpen.focus({ preventScroll: true });
      return;
    }
    ldSmall.textContent = steps[i][0];
    ldBig.textContent = steps[i][1];
    i++;
    showLines(true);
    if (i < steps.length) later(() => showLines(false), hold);
    later(next, hold + gap);
  }
  later(next, 600);

  ldOpen.addEventListener("click", () => revealHero(true));
  ldSkip.addEventListener("click", () => revealHero(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") revealHero(false); });
}

// Scroll reveals
$$(".reveal").forEach((el) => {
  if (el.dataset.delay) el.style.setProperty("--reveal-delay", `${el.dataset.delay}ms`);
});
$$(".letter-line").forEach((el, i) => {
  el.style.transitionDelay = `${(i * 0.09).toFixed(2)}s`;
});
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      if (entry.target.classList.contains("letter-card")) entry.target.classList.add("is-reading");
      if (entry.target.classList.contains("rose-section")) entry.target.classList.add("is-bloomed");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));
$$(".rose-section").forEach((el) => revealObserver.observe(el));

// Tap the rose photo to see it settle into focus again
const roseSection = $("#rose");
const roseReplay = $("#roseReplay");
if (roseSection && roseReplay) {
  roseReplay.addEventListener("click", () => {
    roseSection.classList.remove("is-bloomed");
    void roseSection.offsetWidth;
    roseSection.classList.add("is-bloomed");
    sound.chime(2);
  });
}

// Nav scrolled state
const nav = $("#nav");
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Soft pointer glow + card tilt
if (finePointer.matches && !reduceMotion.matches) {
  document.body.classList.add("has-pointer");
  const glow = $("#cursorGlow");
  let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
  let tx = gx, ty = gy;
  window.addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
  }, { passive: true });
  (function follow() {
    gx += (tx - gx) * 0.09;
    gy += (ty - gy) * 0.09;
    glow.style.setProperty("--cx", `${gx}px`);
    glow.style.setProperty("--cy", `${gy}px`);
    requestAnimationFrame(follow);
  })();

  $$(".photo-card").forEach((card) => {
    const frame = $(".photo-card__frame", card);
    card.addEventListener("pointermove", (e) => {
      const r = frame.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      frame.style.setProperty("--ry", `${(nx - 0.5) * 7}deg`);
      frame.style.setProperty("--rx", `${(0.5 - ny) * 7}deg`);
      frame.style.setProperty("--mx", `${nx * 100}%`);
      frame.style.setProperty("--my", `${ny * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      frame.style.setProperty("--ry", "0deg");
      frame.style.setProperty("--rx", "0deg");
    });
  });
}

/* ── Blur-up image loading ──────────────────────────────────────────────── */
$$(".photo-card img").forEach((img) => {
  const reveal = () => img.classList.add("is-loaded");
  if (img.complete && img.naturalWidth) reveal();
  else img.addEventListener("load", reveal, { once: true });
  img.addEventListener("error", reveal, { once: true });
});

/* ══════════════════════════════════════════════════════════════════════════
   5 · MEMORY LIGHTBOX (View Transitions API + keyboard + heart likes)
   ══════════════════════════════════════════════════════════════════════════ */
const lightbox = $("#lightbox");
const lbImage = $("#lbImage");
const lbTitle = $("#lbTitle");
const lbNote = $("#lbNote");
const lbCounter = $("#lbCounter");
const heartBtn = $("#heartBtn");
const heartCount = $("#heartCount");

const memories = $$(".photo-card").map((card) => {
  const img = $("img", card);
  return {
    card,
    img,
    src: () => img.currentSrc || img.src,
    alt: img.alt,
    title: $(".photo-card__caption strong", card).textContent.trim(),
    note: $(".photo-card__note", card).textContent.trim(),
  };
});

let current = 0;
let lastFocused = null;
const likes = (() => {
  try { return JSON.parse(localStorage.getItem("ny-loves") || "{}"); }
  catch { return {}; }
})();

function updateLightbox(index, animate = true) {
  current = (index + memories.length) % memories.length;
  const m = memories[current];
  const apply = () => {
    lbImage.src = m.src();
    lbImage.alt = m.alt;
    lbTitle.textContent = m.title;
    lbNote.textContent = m.note;
    lbCounter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(memories.length).padStart(2, "0")}`;
    const n = likes[current] || 0;
    heartCount.textContent = n;
    heartBtn.classList.toggle("is-loved", n > 0);
  };
  if (animate && !reduceMotion.matches) {
    lbImage.animate([{ opacity: 0.3, transform: "scale(0.985)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: "cubic-bezier(.22,1,.36,1)" });
  }
  apply();
}

function withTransition(change, oldEl = null, newEl = null) {
  if (!document.startViewTransition || reduceMotion.matches) {
    change();
    return;
  }
  // Give the outgoing image a name for the "old" snapshot, then move it to
  // the incoming image inside the callback for the "new" snapshot.
  if (oldEl) oldEl.style.viewTransitionName = "active-memory";
  const vt = document.startViewTransition(() => {
    if (oldEl) oldEl.style.viewTransitionName = "";
    if (newEl) newEl.style.viewTransitionName = "active-memory";
    change();
  });
  vt.finished.finally(() => {
    if (oldEl) oldEl.style.viewTransitionName = "";
    if (newEl) newEl.style.viewTransitionName = "";
  });
}

function openLightbox(index) {
  lastFocused = document.activeElement;
  updateLightbox(index, false);
  const m = memories[current];
  withTransition(
    () => {
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    },
    m.img,
    lbImage
  );
  setTimeout(() => $(".lightbox__close", lightbox).focus({ preventScroll: true }), 60);
  sound.chime(1);
}

function closeLightbox() {
  const m = memories[current];
  withTransition(
    () => {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    },
    lbImage,
    m.img
  );
  setTimeout(() => lastFocused?.focus({ preventScroll: true }), 80);
}

memories.forEach((m, i) => {
  m.card.addEventListener("click", () => openLightbox(i));
  m.card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(i); }
  });
});

$$("[data-close]", lightbox).forEach((el) => el.addEventListener("click", closeLightbox));
$("#lbPrev").addEventListener("click", () => { updateLightbox(current - 1); sound.chime(0); });
$("#lbNext").addEventListener("click", () => { updateLightbox(current + 1); sound.chime(3); });

heartBtn.addEventListener("click", (e) => {
  likes[current] = (likes[current] || 0) + 1;
  try { localStorage.setItem("ny-loves", JSON.stringify(likes)); } catch {}
  heartCount.textContent = likes[current];
  heartBtn.classList.add("is-loved");
  const r = heartBtn.getBoundingClientRect();
  fx.heartBurst(r.left + r.width / 2, r.top);
  sound.chime(6);
});

document.addEventListener("keydown", (e) => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  else if (e.key === "ArrowLeft") updateLightbox(current - 1);
  else if (e.key === "ArrowRight") updateLightbox(current + 1);
  else if (e.key === "Tab") {
    const focusables = $$("button:not([disabled])", lightbox);
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ── Notes from 1am: unfold the little notes ────────────────────────────── */
$$(".note-card").forEach((card, i) => {
  card.addEventListener("click", () => {
    const open = card.classList.toggle("open");
    card.setAttribute("aria-expanded", String(open));
    if (open) sound.chime(i);
  });
});

/* ── Illustrated memories: tap to unfold the moment ─────────────────────── */
$$(".mm-card").forEach((card, i) => {
  const toggle = () => {
    const open = card.classList.toggle("open");
    card.setAttribute("aria-expanded", String(open));
    if (open) sound.chime(i);
  };
  card.addEventListener("click", toggle);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   6 · WISH LANTERNS
   ══════════════════════════════════════════════════════════════════════════ */
const wishForm = $("#wishForm");
const wishInput = $("#wishInput");
const wishesBoard = $("#wishesBoard");
const WISH_KEY = "ny-wishes-v2";

// ✏️ "A few little wishes from me" — shown until they add their own
const STARTER_WISHES = [
  "♡ More laughter, less worrying.",
  "♡ More spontaneous plans and little adventures.",
  "♡ More coffee conversations and unexpected smiles.",
  "♡ Every little trip we keep talking about.",
  "♡ More beautiful memories, without rushing time.",
  "♡ A year filled with happiness, honesty and understanding.",
];

function readWishes() {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    if (raw === null) {
      localStorage.setItem(WISH_KEY, JSON.stringify(STARTER_WISHES));
      return STARTER_WISHES.slice();
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return STARTER_WISHES.slice();
  }
}

function addWishNote(text) {
  const el = document.createElement("div");
  el.className = "wish-note";
  el.textContent = text; // safe: never innerHTML
  wishesBoard.prepend(el);
  while (wishesBoard.children.length > 10) wishesBoard.lastElementChild.remove();
}

readWishes().slice(0, 10).reverse().forEach(addWishNote);

function releaseWish(raw) {
  const wish = String(raw || "").trim().slice(0, 90);
  if (!wish) {
    wishInput.focus();
    return;
  }
  addWishNote(wish);
  try {
    const saved = readWishes();
    saved.push(wish);
    localStorage.setItem(WISH_KEY, JSON.stringify(saved.slice(-20)));
  } catch {}
  fx.lantern(wish);
  sound.chime(5);
  wishInput.value = "";
}

wishForm.addEventListener("submit", (e) => {
  e.preventDefault();
  releaseWish(wishInput.value);
});

/* ══════════════════════════════════════════════════════════════════════════
   7 · SHARE + TOAST
   ══════════════════════════════════════════════════════════════════════════ */
function toast(message) {
  let el = $("#toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.setAttribute("role", "status");
    Object.assign(el.style, {
      position: "fixed", left: "50%", bottom: "28px", zIndex: "90",
      transform: "translateX(-50%)", padding: "12px 22px", borderRadius: "999px",
      background: "rgba(43, 11, 9, 0.92)", border: "1px solid rgba(232,196,138,.45)",
      color: "#f7dfb3", fontSize: "0.82rem", letterSpacing: "0.06em",
      boxShadow: "0 16px 40px rgba(0,0,0,.45)", backdropFilter: "blur(10px)",
    });
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.animate([{ opacity: 0, transform: "translate(-50%, 12px)" }, { opacity: 1, transform: "translate(-50%, 0)" }], { duration: 300, easing: "ease-out" });
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350 }).finished.then(() => el.remove()), 2600);
}

$("#shareBtn").addEventListener("click", async () => {
  const shareData = {
    title: `Happy New Year, ${PERSONALIZE.to}`,
    text: "A little love note for the new year ♡",
    url: location.href,
  };
  try {
    if (navigator.share) await navigator.share(shareData);
    else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(location.href);
      toast("Link copied — send it with a kiss ♡");
    } else toast("Save this page and gift it to your love ♡");
  } catch (err) {
    if (err.name !== "AbortError") toast("Save this page and gift it to your love ♡");
  }
});
