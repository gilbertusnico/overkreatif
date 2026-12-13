/*
 * "Kota Digital": a dotted, slowly scrolling landscape of digital things (browser windows, phones,
 * charts, padlocks, chat bubbles, server racks, AI chips) above the footer, with a small AI orb
 * that floats along. Objects light up in the accent colour as the orb passes; now and then it
 * draws a link to something in the distance, like the net in the hero.
 * The orb drifts on its own; a click or tap makes it hop.
 * Markup: <div class="fx-city" data-city data-city-ink="rgba(...)" data-city-accent="#..."></div>
 * Runs only while visible (capped at 60 fps); reduced motion draws one still frame.
 * Christmas season (xmas.js): snow on the rooftops and the ground, twinkling string lights on the
 * bigger objects, and a Santa hat on the orb.
 */
import { xmasOn } from "./xmas.js";

// deterministic pseudo-random number in [0,1) for an integer seed
const hash = (n) => {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

/* ------------------------------------------------------------------ */
/* Dotted sprites                                                       */
/* ------------------------------------------------------------------ */
// Each sprite is drawn with its origin at bottom-centre. `lit` = accent version.
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function line(c, x1, y1, x2, y2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
function solid(c, fn) {
  c.save();
  c.setLineDash([]);
  fn();
  c.restore();
}

const SHAPES = {
  browser(c, lit, A) {
    rr(c, -36, -52, 72, 52, 5);
    c.stroke();
    line(c, -36, -42, 36, -42);
    [-30, -25, -20].forEach((x) => solid(c, () => (c.beginPath(), c.arc(x, -47, 1.2, 0, 7), c.fill())));
    if (lit) {
      c.save();
      c.strokeStyle = c.fillStyle = A;
      rr(c, -28, -36, 56, 14, 3);
      c.stroke();
      line(c, -28, -14, 6, -14);
      line(c, -28, -8, -6, -8);
      c.restore();
    } else {
      line(c, -28, -32, 18, -32);
      line(c, -28, -24, 8, -24);
      line(c, -28, -14, -2, -14);
    }
  },
  phone(c, lit, A) {
    rr(c, -14, -54, 28, 54, 6);
    c.stroke();
    line(c, -4, -49, 4, -49);
    if (lit) {
      c.save();
      c.strokeStyle = A;
      rr(c, -9, -42, 18, 12, 2);
      c.stroke();
      line(c, -9, -24, 9, -24);
      solid(c, () => (rr(c, -8, -14, 16, 6, 3), (c.fillStyle = A), c.fill()));
      c.restore();
    } else {
      line(c, -9, -40, 9, -40);
      line(c, -9, -32, 5, -32);
      line(c, -9, -24, 7, -24);
    }
  },
  chart(c, lit, A) {
    line(c, -26, 0, 26, 0);
    line(c, -26, 0, -26, -44);
    const hs = [16, 26, 20, 36];
    hs.forEach((h, i) => {
      const x = -20 + i * 12;
      c.save();
      if (lit) c.strokeStyle = A;
      rr(c, x, -h, 8, h, 1.5);
      c.stroke();
      c.restore();
    });
    if (lit) {
      c.save();
      c.strokeStyle = A;
      c.setLineDash([]);
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-18, -26);
      c.lineTo(-6, -34);
      c.lineTo(6, -30);
      c.lineTo(20, -46);
      c.stroke();
      c.restore();
    }
  },
  lock(c, lit, A) {
    c.beginPath();
    c.arc(0, -30, 9, Math.PI, 0);
    c.lineTo(9, -24);
    c.moveTo(-9, -30);
    c.lineTo(-9, -24);
    c.stroke();
    rr(c, -15, -24, 30, 24, 4);
    c.stroke();
    if (lit) {
      c.save();
      c.strokeStyle = A;
      c.setLineDash([]);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-6, -12);
      c.lineTo(-1, -7);
      c.lineTo(7, -16);
      c.stroke();
      c.restore();
    } else solid(c, () => (c.beginPath(), c.arc(0, -13, 2, 0, 7), c.fill()));
  },
  chat(c, lit, A) {
    c.beginPath();
    rr(c, -24, -46, 48, 30, 10);
    c.stroke();
    line(c, -10, -16, -16, -6);
    line(c, -16, -6, -2, -16);
    [-9, 0, 9].forEach((x) =>
      solid(c, () => {
        c.beginPath();
        c.arc(x, -31, lit ? 2.4 : 1.6, 0, 7);
        c.fillStyle = lit ? A : c.fillStyle;
        c.fill();
      })
    );
  },
  rack(c, lit, A) {
    rr(c, -18, -64, 36, 64, 3);
    c.stroke();
    for (let i = 0; i < 4; i++) {
      const y = -56 + i * 14;
      line(c, -12, y + 6, 4, y + 6);
      solid(c, () => {
        c.beginPath();
        c.arc(10, y + 6, lit ? 2 : 1.4, 0, 7);
        c.fillStyle = lit && i % 2 === 0 ? A : c.fillStyle;
        c.fill();
      });
    }
  },
  chip(c, lit, A) {
    rr(c, -16, -40, 32, 32, 4);
    c.stroke();
    for (let i = 0; i < 3; i++) {
      const o = -8 + i * 8;
      line(c, o, -40, o, -46);
      line(c, o, -8, o, -2);
      line(c, -16, -24 + o, -22, -24 + o);
      line(c, 16, -24 + o, 22, -24 + o);
    }
    c.save();
    if (lit) c.strokeStyle = A;
    rr(c, -8, -32, 16, 16, 2);
    c.stroke();
    c.restore();
    if (lit) solid(c, () => (c.beginPath(), c.arc(0, -24, 2.6, 0, 7), (c.fillStyle = A), c.fill()));
  },
  cloud(c) {
    c.beginPath();
    c.moveTo(-30, 0);
    c.arc(-16, -10, 11, Math.PI * 0.8, Math.PI * 1.6);
    c.arc(2, -16, 15, Math.PI * 1.15, Math.PI * 1.95);
    c.arc(20, -8, 10, Math.PI * 1.4, Math.PI * 0.25);
    c.closePath();
    c.stroke();
  },
  tower(c) {
    line(c, 0, 0, -10, 0);
    line(c, -10, 0, 0, -46);
    line(c, 0, -46, 10, 0);
    line(c, 10, 0, 0, 0);
    line(c, -6, -18, 6, -18);
    [8, 14].forEach((r) => {
      c.beginPath();
      c.arc(0, -46, r, -Math.PI * 0.85, -Math.PI * 0.15);
      c.stroke();
    });
  },
};
// flat tops that collect snow / carry string lights: [half width, top y]
const TOPS = { browser: [36, -52], phone: [14, -54], rack: [18, -64], chip: [16, -40], chat: [20, -46], lock: [9, -39] };
const LIGHTS = ["browser", "rack", "chip", "chat"];
const BULBS = ["#e5484d", "#f5b301", "#2f9e44", "#3b82f6"];
const SNOW_FILL = "#f4f8ff";
const SNOW_EDGE = "rgba(140,172,222,.9)";

function snowCap(c, type, scale) {
  const t = TOPS[type];
  if (!t) return;
  const [w, y] = t;
  c.save();
  c.setLineDash([]);
  c.lineWidth = 1 / scale;
  c.fillStyle = SNOW_FILL;
  c.strokeStyle = SNOW_EDGE;
  c.beginPath();
  c.moveTo(-w - 1.5, y + 1);
  const n = Math.max(2, Math.round(w / 8));
  for (let i = 0; i < n; i++) {
    const x0 = -w - 1.5 + ((2 * w + 3) * i) / n;
    const x1 = -w - 1.5 + ((2 * w + 3) * (i + 1)) / n;
    c.quadraticCurveTo((x0 + x1) / 2, y - 4.5 - ((i * 7) % 3), x1, y + (i === n - 1 ? 1 : -0.5));
  }
  // a small drip on the right side
  c.lineTo(w + 1.5, y + 3.5);
  c.quadraticCurveTo(w - 1, y + 4.5, w - 2.5, y + 1.5);
  c.lineTo(-w - 1.5, y + 1.5);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

const NEAR = ["browser", "phone", "chart", "lock", "chat", "rack", "chip"];
const FAR = ["cloud", "tower", "rack", "cloud", "tower"];

function makeSprite(type, scale, ink, accent, lit, dpr) {
  const W = 64 * scale + 16;
  const H = 72 * scale + 10;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(W * 2 * dpr);
  cv.height = Math.ceil(H * dpr);
  const c = cv.getContext("2d");
  c.scale(dpr, dpr);
  c.translate(W, H - 4);
  c.scale(scale, scale);
  c.strokeStyle = c.fillStyle = ink;
  c.lineWidth = 1.5 / scale;
  c.lineCap = "round";
  c.setLineDash([0.01, 3.4 / scale]); // round dots
  SHAPES[type](c, lit, accent);
  if (xmasOn) snowCap(c, type, scale);
  return { cv, w: W * 2, h: H, ox: W, oy: H - 4 };
}

/* ------------------------------------------------------------------ */
/* Scene                                                                */
/* ------------------------------------------------------------------ */
function city(box) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ink = box.dataset.cityInk || "rgba(20,20,30,.4)";
  const faint = box.dataset.cityFaint || "rgba(20,20,30,.18)";
  const accent = box.dataset.cityAccent || "#0052ff";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  box.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let small = false;
  let sprites = {};
  const SEG = 150; // ground segment width (near layer)

  const build = () => {
    const r = box.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    small = W < 640;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    sprites = {};
    const ns = small ? 0.82 : 1.08;
    state.ns = ns;
    NEAR.forEach((t) => {
      sprites[t] = makeSprite(t, ns, ink, accent, false, dpr);
      sprites[t + ":lit"] = makeSprite(t, ns, ink, accent, true, dpr);
      sprites[t + ":mid"] = makeSprite(t, ns * 0.62, faint, accent, false, dpr);
      sprites[t + ":midlit"] = makeSprite(t, ns * 0.62, faint, accent, true, dpr);
    });
    FAR.forEach((t) => (sprites[t + ":far"] = makeSprite(t, ns * 0.55, faint, accent, false, dpr)));
  };

  // ground level per near segment (3 steps, like a circuit trace)
  const level = (i) => [0, -9, -18][Math.floor(hash(i * 7 + 1) * 3)];
  const groundBase = () => H - (small ? 18 : 22);
  const groundAt = (wx) => {
    const i = Math.floor(wx / SEG);
    const x = wx - i * SEG;
    const a = level(i - 1);
    const b = level(i);
    const ramp = Math.abs(b - a); // 45° step at the start of the segment
    if (x < ramp) return groundBase() + a + (b - a) * (x / ramp);
    return groundBase() + b;
  };

  const lit = new Map(); // object id -> time it lit up
  const links = []; // {mid id, x, y, t}
  const state = { scroll: 0, x: 0, gy: 0, hop: -1, dir: 1, blink: 0, nextBlink: 2 };

  const objNear = (i) => (hash(i * 13 + 5) < (small ? 0.6 : 0.72) ? NEAR[Math.floor(hash(i * 17 + 3) * NEAR.length)] : null);
  const objMid = (i) => (hash(i * 29 + 11) < 0.55 ? NEAR[Math.floor(hash(i * 31 + 7) * NEAR.length)] : null);
  const objFar = (i) => (hash(i * 41 + 19) < 0.5 ? FAR[Math.floor(hash(i * 43 + 2) * FAR.length)] : null);

  const blit = (key, x, y, alpha = 1) => {
    const s = sprites[key];
    if (!s) return;
    ctx.globalAlpha = alpha;
    ctx.drawImage(s.cv, x - s.ox, Math.round(y - s.oy), s.w, s.h);
    ctx.globalAlpha = 1;
  };

  const dottedLine = (x1, y1, x2, y2, color, gap = 4) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.setLineDash([0.01, gap]);
    ctx.stroke();
  };

  // a sagging string of twinkling bulbs just under the snowy top of an object
  function lights(ox, oy, type, seed, t) {
    const [w, top] = TOPS[type];
    const k = state.ns;
    const y = oy + (top + 5) * k;
    const x1 = ox - (w - 3) * k;
    const x2 = ox + (w - 3) * k;
    const sag = 5 * k;
    const at = (u) => [x1 + (x2 - x1) * u, y + Math.sin(Math.PI * u) * sag];
    ctx.save();
    ctx.setLineDash([]);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = faint;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.quadraticCurveTo(ox, y + sag * 2, x2, y);
    ctx.stroke();
    const n = w >= 30 ? 6 : 4;
    for (let j = 0; j < n; j++) {
      const [bx, by] = at((j + 0.5) / n);
      const tw = reduce ? 1 : 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.4 + j * 1.7 + seed));
      const col = BULBS[(j + seed) % BULBS.length];
      ctx.globalAlpha = tw * 0.35;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by + 1.5, 4.2 * k, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 0.55 + tw * 0.45;
      ctx.beginPath();
      ctx.arc(bx, by + 1.5, 1.9 * k, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(now) {
    const t = now / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.4;

    // far layer: clouds / towers / racks, slowest
    const farScroll = state.scroll * 0.28;
    const FS = 230;
    for (let i = Math.floor(farScroll / FS) - 1; i <= Math.floor((farScroll + W) / FS) + 1; i++) {
      const type = objFar(i);
      if (!type) continue;
      const x = i * FS + hash(i * 3 + 9) * 120 - farScroll;
      const y = type === "cloud" ? H * (0.2 + hash(i) * 0.14) : H - (small ? 44 : 62);
      blit(type + ":far", x, y, 0.8);
    }

    // mid layer: smaller faint objects on a straight horizon
    const midScroll = state.scroll * 0.55;
    const MS = 120;
    const horizon = H - (small ? 42 : 56);
    dottedLine(0, horizon, W, horizon, "rgba(127,127,127,.22)", 5);
    for (let i = Math.floor(midScroll / MS) - 1; i <= Math.floor((midScroll + W) / MS) + 1; i++) {
      const type = objMid(i);
      if (!type) continue;
      const x = i * MS + 30 + hash(i * 5 + 1) * 60 - midScroll;
      const id = "m" + i;
      const lt = lit.get(id);
      const a = lt ? Math.max(0, 1 - (now - lt) / 2200) : 0;
      blit(type + ":mid", x, horizon, 1);
      if (a > 0) blit(type + ":midlit", x, horizon, a);
      // the orb reaches out to a distant object it passes
      if (!lt && Math.abs(x - state.x) < 14 && now - (state.lastLink || 0) > 2600) {
        lit.set(id, now);
        state.lastLink = now;
        links.push({ id, x: x + midScroll, type, t: now });
      }
    }

    // near ground: one dotted run per segment (stable dots while scrolling), node at each step
    const scroll = state.scroll;
    for (let i = Math.floor(scroll / SEG) - 1; i <= Math.floor((scroll + W) / SEG) + 1; i++) {
      const x0 = i * SEG - scroll;
      const a = level(i - 1);
      const b = level(i);
      const ramp = Math.abs(b - a);
      ctx.strokeStyle = ink;
      ctx.setLineDash([0.01, 3.2]);
      ctx.beginPath();
      ctx.moveTo(x0, groundBase() + a);
      ctx.lineTo(x0 + ramp, groundBase() + b);
      ctx.lineTo(x0 + SEG, groundBase() + b);
      ctx.stroke();
      if (xmasOn) {
        ctx.save();
        ctx.setLineDash([]);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = "rgba(170,198,238,.6)";
        ctx.beginPath();
        ctx.moveTo(x0, groundBase() + a - 2);
        ctx.lineTo(x0 + ramp, groundBase() + b - 2);
        ctx.lineTo(x0 + SEG, groundBase() + b - 2);
        ctx.stroke();
        ctx.restore();
      }
      if (ramp) {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(x0 + ramp, groundBase() + b, 2, 0, 7);
        ctx.fill();
      }
      // small trace dropping from some nodes, like a circuit
      if (hash(i * 53 + 3) < 0.35) {
        const tx = x0 + ramp + 20 + hash(i) * 60;
        dottedLine(tx, groundBase() + b, tx + 10, groundBase() + b + 10, faint, 3.2);
      }
      const type = objNear(i);
      if (type) {
        const ox = x0 + ramp + 34 + hash(i * 19 + 4) * (SEG - ramp - 70);
        const oy = groundBase() + b;
        const id = "n" + i;
        if (Math.abs(ox - state.x) < 30) lit.set(id, now);
        const lt = lit.get(id);
        const la = lt ? Math.max(0, 1 - (now - lt) / 1800) : 0;
        blit(type, ox, oy, 1 - la * 0.6);
        if (la > 0) blit(type + ":lit", ox, oy, la);
        if (xmasOn && LIGHTS.includes(type)) lights(ox, oy, type, i, t);
      }
    }

    // links from the orb to distant objects, fading out
    const orbY = (() => {
      const g = state.gy;
      const hopP = state.hop >= 0 ? (now - state.hop) / 520 : 2;
      const hopY = hopP < 1 ? Math.sin(Math.PI * hopP) * 24 : 0;
      return g - (small ? 30 : 38) + Math.sin(t * 2.1) * 3.5 - hopY;
    })();
    for (let k = links.length - 1; k >= 0; k--) {
      const L = links[k];
      const age = (now - L.t) / 1400;
      if (age >= 1) {
        links.splice(k, 1);
        continue;
      }
      const lx = L.x - midScroll;
      ctx.globalAlpha = 1 - age;
      dottedLine(state.x, orbY, lx, horizon - 22, accent, 3);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(lx, horizon - 22, 2.2, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // shadow
    const g = groundAt(state.x + scroll);
    ctx.fillStyle = "rgba(127,127,127,.18)";
    ctx.beginPath();
    ctx.ellipse(state.x, g - 1, Math.max(5, 12 - (g - orbY - 34) * 0.1), 2.4, 0, 0, 7);
    ctx.fill();

    // the AI orb
    const r = small ? 9 : 11.5;
    const glow = ctx.createRadialGradient(state.x, orbY, 0, state.x, orbY, r * 2.6);
    glow.addColorStop(0, accent + "55");
    glow.addColorStop(1, accent + "00");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(state.x, orbY, r * 2.6, 0, 7);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(state.x, orbY, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath();
    ctx.arc(state.x - r * 0.35, orbY - r * 0.4, r * 0.35, 0, 7);
    ctx.fill();
    // eyes look where it is heading; blink now and then
    if (t > state.nextBlink) {
      state.blink = t;
      state.nextBlink = t + 2.5 + Math.random() * 3;
    }
    const closed = t - state.blink < 0.14;
    ctx.fillStyle = "#fff";
    const ex = state.dir * r * 0.18;
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.ellipse(state.x + ex + s * r * 0.34, orbY + r * 0.05, r * 0.14, closed ? r * 0.03 : r * 0.2, 0, 0, 7);
      ctx.fill();
    });
    if (xmasOn) {
      // Santa hat, tip flopping back against the direction of travel
      const hx = state.x;
      const hy = orbY - r * 0.62;
      const tipX = hx - state.dir * r * 1.05 + Math.sin(t * 2.1) * r * 0.08;
      const tipY = hy - r * 1.05;
      ctx.fillStyle = "#d9262f";
      ctx.beginPath();
      ctx.moveTo(hx - r * 0.82, hy);
      ctx.quadraticCurveTo(hx - r * 0.2, hy - r * 1.25, tipX, tipY);
      ctx.quadraticCurveTo(hx + r * 0.25, hy - r * 0.9, hx + r * 0.82, hy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(hx, hy, r * 0.92, r * 0.26, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tipX, tipY, r * 0.24, 0, 7);
      ctx.fill();
    }
    // sparkle
    const tw = 0.6 + Math.sin(t * 3.2) * 0.4;
    const sx = state.x + (xmasOn ? r * 1.25 : r * 0.9);
    const sy = orbY - r * 1.5;
    const sr = 2.5 + tw * 2;
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.5 + tw * 0.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx + sr * 0.28, sy - sr * 0.28);
    ctx.lineTo(sx + sr, sy);
    ctx.lineTo(sx + sr * 0.28, sy + sr * 0.28);
    ctx.lineTo(sx, sy + sr);
    ctx.lineTo(sx - sr * 0.28, sy + sr * 0.28);
    ctx.lineTo(sx - sr, sy);
    ctx.lineTo(sx - sr * 0.28, sy - sr * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // forget old lights
    if (lit.size > 80) for (const [k, v] of lit) if (now - v > 3000) lit.delete(k);
  }

  // movement
  let last = 0;
  // frame-rate independent easing: same feel at 60 or 120 Hz
  const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
  const step = (now) => {
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    state.scroll += dt * (small ? 22 : 30);
    const tx = W * (small ? 0.32 : 0.28) + Math.sin(now / 6500) * W * 0.06;
    const vx = (tx - state.x) * ease(3.2, dt);
    state.dir = vx < -0.02 ? -1 : 1;
    state.x += vx;
    state.gy += (groundAt(state.x + state.scroll) - state.gy) * ease(7, dt);
  };

  build();
  state.x = W * (small ? 0.32 : 0.28);
  state.gy = groundAt(state.x);

  if (reduce) {
    draw(performance.now());
    new ResizeObserver(() => (build(), (state.x = W * 0.3), (state.gy = groundAt(state.x)), draw(performance.now()))).observe(box);
    return;
  }

  // click or tap: the orb hops
  box.addEventListener("pointerdown", () => (state.hop = performance.now()));

  let running = false;
  let raf = 0;
  let lastDraw = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    // cap at 60 fps (120 Hz screens draw every other frame); a little slack for timer jitter
    if (now - lastDraw < 1000 / 60 - 2) return;
    lastDraw = now;
    step(now);
    draw(now);
  };
  new IntersectionObserver((entries) => {
    const vis = entries[entries.length - 1].isIntersecting;
    if (vis && !running) {
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    } else if (!vis && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }).observe(box);
  new ResizeObserver(() => {
    build();
    if (!running) draw(performance.now());
  }).observe(box);
}

export function initFooterCity() {
  document.querySelectorAll("[data-city]").forEach((box) => {
    try {
      city(box);
    } catch (e) {
      box.remove();
    }
  });
}
