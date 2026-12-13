/*
 * Christmas season (1 Dec – 6 Jan, visitor's local date): turns itself on and off every year.
 *  - light snowfall over the page (fixed canvas, few flakes, 30 fps, pauses when the tab is hidden)
 *  - a Santa hat that drops onto the header logo once the page has loaded (wiggles on hover)
 *  - a frosty edge at the top of the hero, and an icier hero NET colour (see icy())
 *  - the footer "Kota Digital" reads xmasOn for its snowy version (footer-city.js)
 * Reduced motion: no snowfall, the hat simply sits on the logo, the frost does not shimmer.
 * Test outside the season with ?xmas=1 (or turn it off with ?xmas=0).
 */

function season() {
  const q = new URLSearchParams(location.search).get("xmas");
  if (q === "1") return true;
  if (q === "0") return false;
  const d = new Date();
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

export const xmasOn = season();
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Shift a 0xRRGGBB colour towards ice blue (hero NET during the season). */
export function icy(hex) {
  if (!xmasOn) return hex;
  const ice = [0x7f, 0xc4, 0xff];
  const mix = (sh, i) => Math.round(((hex >> sh) & 255) * 0.6 + ice[i] * 0.4);
  return (mix(16, 0) << 16) | (mix(8, 1) << 8) | mix(0, 2);
}

const CSS = `
.xm-logo{position:relative;display:inline-block;line-height:0;vertical-align:middle}
.xm-hat{position:absolute;left:-7%;top:-21%;width:31%;height:auto;pointer-events:none;overflow:visible;
  transform-origin:30% 85%;transform:rotate(-16deg);filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))}
.xm-hat__pom{transform-box:fill-box;transform-origin:50% 0%}
.xm-snow{position:fixed;inset:0;width:100%;height:100%;z-index:45;pointer-events:none}
.xm-frost{position:absolute;left:0;right:0;top:0;height:min(180px,30%);z-index:-1;pointer-events:none;overflow:hidden;
  background:linear-gradient(to bottom,rgba(206,226,255,.55),rgba(220,236,255,.22) 45%,rgba(230,242,255,0));}
.xm-frost::before{content:"";position:absolute;inset:0;
  background:radial-gradient(circle at 12% 10%,rgba(255,255,255,.9) 0 1.2px,transparent 2px),
    radial-gradient(circle at 37% 22%,rgba(255,255,255,.8) 0 1px,transparent 1.8px),
    radial-gradient(circle at 63% 8%,rgba(255,255,255,.9) 0 1.4px,transparent 2.2px),
    radial-gradient(circle at 81% 26%,rgba(255,255,255,.8) 0 1px,transparent 1.8px),
    radial-gradient(circle at 93% 12%,rgba(255,255,255,.85) 0 1.2px,transparent 2px);
  animation:xmTwinkle 4.5s ease-in-out infinite alternate}
.xm-frost::after{content:"";position:absolute;inset:0;
  background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%) -100% 0/60% 100% no-repeat;
  animation:xmSheen 9s ease-in-out infinite}
@keyframes xmTwinkle{from{opacity:.35}to{opacity:1}}
@keyframes xmSheen{0%,55%{background-position:-100% 0}100%{background-position:250% 0}}
@media (prefers-reduced-motion:reduce){.xm-frost::before,.xm-frost::after{animation:none}.xm-frost::after{display:none}}
`;

/* ------------------------------------------------------------------ */
/* Santa hat on the header logo                                        */
/* ------------------------------------------------------------------ */
const HAT = `<svg class="xm-hat" viewBox="0 0 64 56" aria-hidden="true" focusable="false">
  <path d="M9 41C12 23 24 9 40 8c10-1 16 5 17 19-3-6-8-8-12-5-4 4 1 12 10 19Z" fill="#d9262f"/>
  <path d="M40 8c10-1 16 5 17 19-3-6-8-8-12-5-2 2-2 6 0 10-7-4-9-14-5-24Z" fill="#b51d26"/>
  <path d="M15 33c6-14 16-22 26-23" fill="none" stroke="#ff6b6b" stroke-width="2" stroke-linecap="round" opacity=".55"/>
  <rect x="4" y="37" width="56" height="14" rx="7" fill="#fff" stroke="#dfe6f1" stroke-width="1.2"/>
  <g class="xm-hat__pom"><circle cx="57" cy="29" r="6.5" fill="#fff" stroke="#dfe6f1" stroke-width="1.2"/></g>
</svg>`;

function hats() {
  const logos = [...document.querySelectorAll('img[alt="Overkreatif"]')].filter((img) => !img.closest("footer, .mnav"));
  logos.forEach((img, n) => {
    const wrap = document.createElement("span");
    wrap.className = "xm-logo";
    img.replaceWith(wrap);
    wrap.appendChild(img);
    wrap.insertAdjacentHTML("beforeend", HAT);
    const hat = wrap.lastElementChild;
    if (reduce || !hat.animate) return;
    const pom = hat.querySelector(".xm-hat__pom");
    hat.style.opacity = "0";
    const wiggle = () => {
      hat.animate(
        [{ transform: "rotate(-16deg)" }, { transform: "rotate(-24deg)" }, { transform: "rotate(-11deg)" }, { transform: "rotate(-18deg)" }, { transform: "rotate(-16deg)" }],
        { duration: 900, easing: "ease-in-out" }
      );
      pom.animate([{ transform: "rotate(0)" }, { transform: "rotate(30deg)" }, { transform: "rotate(-22deg)" }, { transform: "rotate(10deg)" }, { transform: "rotate(0)" }], {
        duration: 1100,
        easing: "ease-out",
      });
    };
    const drop = () => {
      hat.style.opacity = "";
      const a = hat.animate(
        [
          { transform: "translateY(-180%) rotate(-50deg)", opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: "translateY(6%) rotate(-10deg)", offset: 0.62 },
          { transform: "translateY(-14%) rotate(-21deg)", offset: 0.8 },
          { transform: "translateY(0) rotate(-16deg)", opacity: 1, offset: 1 },
        ],
        { duration: 1000, easing: "cubic-bezier(.3,.7,.4,1)" }
      );
      a.onfinish = wiggle;
    };
    const go = () => setTimeout(drop, 500 + n * 60);
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    let busy = 0;
    wrap.closest("a")?.addEventListener("pointerenter", () => {
      const now = performance.now();
      if (now - busy < 1200) return;
      busy = now;
      wiggle();
    });
  });
}

/* ------------------------------------------------------------------ */
/* Frost at the top of the hero                                        */
/* ------------------------------------------------------------------ */
function frost() {
  document.querySelectorAll("[data-net-color]").forEach((hero) => {
    if (getComputedStyle(hero).position === "static") hero.style.position = "relative";
    hero.style.isolation = "isolate";
    const f = document.createElement("div");
    f.className = "xm-frost";
    f.setAttribute("aria-hidden", "true");
    hero.prepend(f);
  });
}

/* ------------------------------------------------------------------ */
/* Snowfall                                                             */
/* ------------------------------------------------------------------ */
function flakeSprite(r, dpr) {
  const s = Math.ceil((r * 2 + 4) * dpr);
  const cv = document.createElement("canvas");
  cv.width = cv.height = s;
  const c = cv.getContext("2d");
  const m = s / 2;
  // soft snowball: highlight up-left, pale blue body, feathered edge (reads as snow on light and dark)
  const g = c.createRadialGradient(m - m * 0.25, m - m * 0.25, 0, m, m, m);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(214,228,250,.95)");
  g.addColorStop(0.8, "rgba(184,205,240,.7)");
  g.addColorStop(1, "rgba(184,205,240,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(m, m, m, 0, 7);
  c.fill();
  return cv;
}

function snow() {
  if (reduce) return;
  const conn = navigator.connection;
  if (conn && conn.saveData) return;
  const canvas = document.createElement("canvas");
  canvas.className = "xm-snow";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  document.body.appendChild(canvas);

  let W = 0;
  let H = 0;
  let dpr = 1;
  let sprites = [];
  const sizes = [2, 2.8, 3.6, 4.6];
  const flakes = [];
  const size = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    sprites = sizes.map((r) => flakeSprite(r, dpr));
    const want = W < 768 ? 16 : 30;
    while (flakes.length < want) flakes.push(make(true));
    flakes.length = want;
  };
  function make(anywhere) {
    const k = Math.floor(Math.random() * sizes.length);
    return {
      k,
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      vy: 18 + k * 9 + Math.random() * 10, // bigger = closer = faster
      sway: 8 + Math.random() * 18,
      phase: Math.random() * 6.28,
      freq: 0.4 + Math.random() * 0.6,
      a: 0.55 + Math.random() * 0.4,
    };
  }

  let last = 0;
  let lastDraw = 0;
  let raf = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (now - lastDraw < 1000 / 30 - 2) return;
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = lastDraw = now;
    const t = now / 1000;
    const wind = Math.sin(t * 0.13) * 10;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt;
      f.x += wind * dt;
      if (f.y > H + 10) flakes[i] = Object.assign(make(false), { x: Math.random() * W });
      if (f.x < -20) f.x += W + 40;
      else if (f.x > W + 20) f.x -= W + 40;
      const x = f.x + Math.sin(t * f.freq + f.phase) * f.sway;
      const sp = sprites[f.k];
      ctx.globalAlpha = f.a;
      ctx.drawImage(sp, Math.round(x * dpr - sp.width / 2), Math.round(f.y * dpr - sp.height / 2));
    }
    ctx.globalAlpha = 1;
  };
  const start = () => {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  size();
  window.addEventListener("resize", size, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  canvas.style.opacity = "0";
  canvas.style.transition = "opacity 2s ease";
  start();
  requestAnimationFrame(() => (canvas.style.opacity = "1"));
}

export function initXmas() {
  if (!xmasOn) return;
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);
  hats();
  frost();
  // snow only once the page has loaded and the main thread is quiet (keeps LCP/TBT untouched)
  const later = () =>
    "requestIdleCallback" in window ? requestIdleCallback(snow, { timeout: 3000 }) : setTimeout(snow, 1500);
  if (document.readyState === "complete") setTimeout(later, 800);
  else window.addEventListener("load", () => setTimeout(later, 800), { once: true });
}
