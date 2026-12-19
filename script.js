/* =========================================================
   WINTER PORTFOLIO SCRIPT
   1. Snowfall   2. Mobile menu   3. Skill ornaments
   4. Highlight the current section in the menu
   5. Snow forest background   6. Custom cursor and sparkle trail
   You only need to change the SETTINGS below.
   ========================================================= */

// ---------- SETTINGS (safe to edit) ----------
const SNOW = {
  amount: 90,       // number of snowflakes on a desktop screen
  minSize: 1.5,     // smallest flake
  maxSize: 4.5,     // biggest flake
  speed: 1,         // 0.5 = slow, 2 = fast
  wind: 0.4         // sideways drift
};

// ---------- 1. SNOWFALL ----------
const canvas = document.getElementById("snow");
const ctx = canvas.getContext("2d");
const snowBtn = document.getElementById("snowBtn");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let flakes = [];
let snowOn = !reduceMotion;       // respects "reduce motion" setting
let frameId = null;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const count = Math.round(SNOW.amount * Math.min(1, canvas.width / 1000 + 0.3));
  flakes = Array.from({ length: count }, makeFlake);
}

function makeFlake() {
  const size = SNOW.minSize + Math.random() * (SNOW.maxSize - SNOW.minSize);
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size,
    fall: (0.4 + size / 4) * SNOW.speed,   // bigger flakes fall faster
    sway: Math.random() * Math.PI * 2
  };
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (const f of flakes) {
    f.sway += 0.01;
    f.y += f.fall;
    f.x += Math.sin(f.sway) * 0.5 + SNOW.wind;
    if (f.y > canvas.height + 5) { f.y = -5; f.x = Math.random() * canvas.width; }
    if (f.x > canvas.width + 5) f.x = -5;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
    ctx.fill();
  }
  frameId = requestAnimationFrame(draw);
}

function setSnow(on) {
  snowOn = on;
  snowBtn.textContent = on ? "Snow: on" : "Snow: off";
  snowBtn.setAttribute("aria-pressed", String(on));
  if (on) { if (!frameId) draw(); }
  else { cancelAnimationFrame(frameId); frameId = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}

window.addEventListener("resize", resize);
snowBtn.addEventListener("click", () => setSnow(!snowOn));
resize();
setSnow(snowOn);

// ---------- 2. MOBILE MENU ----------
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach(link =>
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  })
);

// ---------- 3. SKILL ORNAMENTS (tap to show the note on phones) ----------
const balls = document.querySelectorAll(".ball");
balls.forEach(ball => {
  ball.addEventListener("click", () => {
    const wasOpen = ball.classList.contains("open");
    balls.forEach(b => b.classList.remove("open"));
    if (!wasOpen) ball.classList.add("open");
  });
});

// ---------- 4. HIGHLIGHT CURRENT SECTION IN THE MENU ----------
const menuLinks = document.querySelectorAll(".nav__links a");
const sections = document.querySelectorAll("main section[id]");

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      menuLinks.forEach(a =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
      );
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });

sections.forEach(s => observer.observe(s));


// ---------- 5. CUSTOM CURSOR + SPARKLE TRAIL ----------
const CURSOR = {
  trail: true,                       // false = no sparkle trail
  symbols: ["❄", "❅", "❆", "✦"],    // shapes left behind by the mouse
  clickBurst: 10                     // sparkles when you click
};

const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (hasMouse) {
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  document.body.classList.add("has-cursor");

  let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100, lastSpark = 0;

  window.addEventListener("mousemove", e => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;

    const now = performance.now();
    if (CURSOR.trail && !reduceMotion && now - lastSpark > 45) {
      lastSpark = now;
      sparkle(mouseX, mouseY);
    }
  });

  // The ring follows the dot with a soft delay
  (function followRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    requestAnimationFrame(followRing);
  })();

  // Ring grows over links, buttons and ornaments
  document.addEventListener("mouseover", e => {
    ring.classList.toggle("is-hover", !!e.target.closest("a, button, .card--link"));
  });
  document.addEventListener("mousedown", () => ring.classList.add("is-down"));
  document.addEventListener("mouseup", () => ring.classList.remove("is-down"));

  document.addEventListener("click", e => {
    if (reduceMotion) return;
    for (let i = 0; i < CURSOR.clickBurst; i++) sparkle(e.clientX, e.clientY, true);
  });

  function sparkle(x, y, burst = false) {
    const s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = CURSOR.symbols[Math.floor(Math.random() * CURSOR.symbols.length)];
    s.style.left = x + "px";
    s.style.top = y + "px";
    s.style.fontSize = (8 + Math.random() * 10) + "px";
    const spread = burst ? 70 : 18;
    s.style.setProperty("--dx", (Math.random() - 0.5) * spread * 2 + "px");
    s.style.setProperty("--dy", (burst ? (Math.random() - 0.5) * 140 : 20 + Math.random() * 30) + "px");
    s.style.setProperty("--rot", (Math.random() - 0.5) * 240 + "deg");
    document.body.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  }
}

// ---------- 6. CERTIFICATE VIEWER ----------
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");
let lastOpener = null;

function openCertificate(button) {
  lastOpener = button;
  lightboxImg.src = button.dataset.full;
  lightboxImg.alt = button.querySelector("img").alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";   // stop page scrolling behind
  lightboxClose.focus();
}

function closeCertificate() {
  lightbox.hidden = true;
  lightboxImg.src = "";
  document.body.style.overflow = "";
  if (lastOpener) lastOpener.focus();
}

document.querySelectorAll(".cert__open").forEach(btn =>
  btn.addEventListener("click", () => openCertificate(btn))
);
lightboxClose.addEventListener("click", closeCertificate);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeCertificate(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !lightbox.hidden) closeCertificate(); });

// ---------- 8. TILT EFFECT ON CARDS ----------
const TILT = {
  max: 8,                           // tilt angle in degrees (try 4 for subtle, 12 for strong)
  scale: 1.03,                      // slight zoom on hover
  selector: ".card, .cert, .facts"  // which blocks tilt
};

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
  document.querySelectorAll(TILT.selector).forEach(el => {
    el.classList.add("tilt");
    let frame = null;

    el.addEventListener("mousemove", e => {
      if (frame) return;                       // at most once per frame
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rotX = (0.5 - py) * TILT.max * 2;
        const rotY = (px - 0.5) * TILT.max * 2;
        el.style.transform =
          `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${TILT.scale})`;
        frame = null;
      });
    });

    el.addEventListener("mouseleave", () => {
      cancelAnimationFrame(frame); frame = null;
      el.style.transform = "";                 // glides back to flat
    });
  });
}

// ---------- 9. SECTIONS FADE UP ON SCROLL ----------
if (!reduceMotion && "IntersectionObserver" in window) {
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("is-visible");
        revealer.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".section").forEach(el => {
    el.classList.add("reveal");
    revealer.observe(el);
  });
}

// ---------- 10. PROGRESS BAR + BACK TO TOP ----------
const progressBar = document.getElementById("progress");
const toTopBtn = document.getElementById("toTop");
let scrollTicking = false;

window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    toTopBtn.classList.toggle("show", window.scrollY > 600);
    scrollTicking = false;
  });
}, { passive: true });

toTopBtn.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
);

// ---------- 11. TYPING TAGLINE ----------
const typedEl = document.getElementById("typed");
const PHRASES = [                    // EDIT: your own sentences
  "Starting small, building steadily",
  "Learning Python and web development",
  "Turning ideas into things that work"
];

if (typedEl && !reduceMotion) {
  let phraseIndex = 0, chars = 0, deleting = false;
  (function type() {
    const text = PHRASES[phraseIndex];
    chars += deleting ? -1 : 1;
    typedEl.textContent = text.slice(0, chars);

    let delay = deleting ? 35 : 70;
    if (!deleting && chars === text.length) { deleting = true; delay = 1800; }       // pause when fully typed
    else if (deleting && chars === 0) { deleting = false; phraseIndex = (phraseIndex + 1) % PHRASES.length; delay = 400; }
    setTimeout(type, delay);
  })();
}