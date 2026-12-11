/*
 * Decorative extras shared by the homepage and product pages:
 *  - heroNet():      Vanta.js NET behind a hero (three.js chunk loaded after the page has loaded)
 *  - initNotes():    Rough Notation marks on words in headings ([data-annotate])
 *  - initLotties():  small looping Lottie illustrations ([data-lottie])
 * Content never depends on any of these: if a chunk fails to load, nothing is missing.
 */
import { annotate } from "rough-notation";

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Chunks live next to the bundle that loaded this code (js/motion.min.js or js/products-motion.min.js).
const chunk = (name) => {
  const own = document.querySelector('script[type="module"][src*="motion.min.js"]');
  // same ?v= cache-busting stamp as the bundle (tools/stamp-assets.js)
  const v = own ? new URL(own.src).search : "";
  return new URL(name + v, own ? own.src : new URL("js/", document.baseURI)).href;
};

// Run fn once the page has fully loaded and the main thread has a quiet moment,
// so the extra chunks never compete with the first paint (LCP) or the hero animation.
function afterLoad(fn, delay = 0) {
  const idle = () =>
    "requestIdleCallback" in window ? requestIdleCallback(() => fn(), { timeout: 3000 }) : setTimeout(fn, 1500);
  const go = () => setTimeout(idle, delay);
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}

/* ------------------------------------------------------------------ */
/* Vanta NET hero background                                           */
/* ------------------------------------------------------------------ */
// Any CSS colour (rgb, oklch, …) → 0xRRGGBB via a 1px canvas; null when transparent.
function toHex(css) {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return a < 250 ? null : (r << 16) | (g << 8) | b;
}

// The colour actually behind the hero (first ancestor with a solid background).
function backdrop(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const hex = toHex(getComputedStyle(n).backgroundColor);
    if (hex !== null) return hex;
  }
  return 0xffffff;
}

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) {
    return false;
  }
}

/**
 * @param {HTMLElement} hero
 * @param {object} o  color (hex int), opacity, mask (CSS mask-image), isolate (bool),
 *                    maxHeight (CSS length), points, maxDistance, spacing
 */
export function heroNet(hero, o = {}) {
  if (!hero || reduceMotion() || !webglOK()) return;
  const conn = navigator.connection;
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ""))) return;

  const layer = document.createElement("div");
  layer.className = "fx-net";
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, {
    position: "absolute",
    left: "0",
    right: "0",
    top: "0",
    height: o.maxHeight || "100%",
    zIndex: "-1",
    pointerEvents: "none",
    opacity: "0",
    transition: "opacity 1.6s ease",
    overflow: "hidden",
  });
  if (o.mask) {
    layer.style.webkitMaskImage = layer.style.maskImage = o.mask;
    // several mask layers: show the net only where all of them do
    if (o.mask.includes("), ")) {
      layer.style.maskComposite = "intersect";
      layer.style.webkitMaskComposite = "source-in";
    }
  }
  if (getComputedStyle(hero).position === "static") hero.style.position = "relative";
  // product heroes sit on a page background: give the layer a stacking context to live in
  if (o.isolate) hero.style.isolation = "isolate";
  hero.prepend(layer);

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    import(chunk("vanta-net.min.js"))
      .then(({ mount }) => {
        const small = window.innerWidth < 768;
        const net = mount(layer, {
          color: o.color,
          backgroundColor: backdrop(hero),
          backgroundAlpha: 0,
          points: o.points || (small ? 8 : 10),
          maxDistance: o.maxDistance || 22,
          spacing: o.spacing || 18,
          showDots: true,
          mouseControls: true,
          touchControls: false,
          gyroControls: false,
          scale: 1,
          scaleMobile: Math.max(1, (window.devicePixelRatio || 1) / 1.5),
        });
        // The net drifts slowly: 30 fps looks the same and halves the CPU/GPU work (Vanta renders
        // only while isOnScreen() is true, so skipping every other call skips every other frame).
        if (net && net.isOnScreen) {
          const onScreen = net.isOnScreen.bind(net);
          let odd = false;
          net.isOnScreen = () => (odd = !odd) && onScreen();
        }
        requestAnimationFrame(() => (layer.style.opacity = String(o.opacity ?? 1)));
      })
      .catch(() => layer.remove());
  };

  // Start on the visitor's first interaction after load (mouse move, scroll, touch, key), and
  // only while the hero is on screen. WebGL plus Vanta's per-frame work would otherwise land in
  // the page's loading window: on a phone, and in PageSpeed/Lighthouse (which run without a GPU
  // and never interact), that shows up as seconds of blocking time.
  afterLoad(() => {
    let heroVisible = false;
    let interacted = false;
    const maybeStart = () => heroVisible && interacted && start();
    const io = new IntersectionObserver((entries) => {
      heroVisible = entries[entries.length - 1].isIntersecting;
      maybeStart();
      if (started) io.disconnect();
    });
    io.observe(hero);
    const events = ["pointermove", "pointerdown", "touchstart", "scroll", "keydown", "wheel"];
    const onFirst = () => {
      events.forEach((ev) => window.removeEventListener(ev, onFirst, true));
      interacted = true;
      maybeStart();
    };
    events.forEach((ev) => window.addEventListener(ev, onFirst, { capture: true, passive: true }));
  }, o.delay ?? 0);
}

/* ------------------------------------------------------------------ */
/* Rough Notation on heading words                                     */
/* ------------------------------------------------------------------ */
// Markup: <span data-annotate="underline|highlight|circle|box" data-annotate-color="#hex">…</span>
// Drawn once the heading's own entrance has finished, redrawn every time it scrolls back in.
const settled = (heading) =>
  !Array.from(heading.querySelectorAll("*")).some(
    (n) => n.style && (n.style.transform || n.style.opacity || n.style.clipPath)
  );

// An inline box is taller than a tightly leaded line (Nunito's ascent + descent is ~1.36em), so on a
// wrapped display heading (leading ~1.05) an underline at the box bottom lands on the next line's
// capitals. Pull it up to just under the descenders there; normal leading keeps the default gap.
function underPad(el) {
  const cs = getComputedStyle(el);
  const fs = parseFloat(cs.fontSize);
  const lh = parseFloat(cs.lineHeight);
  return lh && lh / fs < 1.25 ? -Math.round(fs * 0.18) : 3;
}

export function initNotes(defaults = {}) {
  const marks = document.querySelectorAll("[data-annotate]");
  if (!marks.length) return;
  const still = reduceMotion();

  const small = window.matchMedia("(max-width: 639px)").matches;
  marks.forEach((el) => {
    // On phones headings wrap tightly: a circle would cut into the line above, so it becomes an
    // underline unless the markup asks for something else (data-annotate-sm="highlight|none|…").
    let type = el.dataset.annotate || "underline";
    if (small) type = el.dataset.annotateSm || (type === "circle" ? "underline" : type);
    if (type === "none") return;
    let color = el.dataset.annotateColor || defaults.color || "#2563eb";
    // a highlight sits on top of the words: a solid colour (e.g. a circle's colour reused on phones)
    // must become a translucent marker or it would hide them
    const hex = /^#([0-9a-f]{6})$/i.exec(color);
    if (type === "highlight" && hex) {
      const n = parseInt(hex[1], 16);
      color = `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},.18)`;
    }
    const heading = el.closest("h1,h2,h3") || el;
    let note = null;
    let shown = false;
    let timer = 0;

    const make = () => {
      // Anchor the mark's SVG to the heading itself, so content loading in above it
      // (lazy images, accordions) moves the heading and its mark together.
      if (getComputedStyle(heading).position === "static") heading.style.position = "relative";
      // A word group animated as one inline-block (e.g. a gradient phrase) has a single box even when
      // it wraps: mark an inline wrapper inside it instead, so underlines/highlights follow each line.
      let target = el;
      if (type !== "circle" && type !== "box" && getComputedStyle(el).display !== "inline") {
        target = el.querySelector(":scope > .fx-note-line");
        if (!target) {
          target = document.createElement("span");
          target.className = "fx-note-line";
          while (el.firstChild) target.appendChild(el.firstChild);
          el.appendChild(target);
        }
      }
      return annotate(target, {
        type,
        color,
        animate: !still,
        animationDuration: type === "highlight" ? 700 : 900,
        strokeWidth: type === "highlight" ? 1 : type === "circle" ? 2 : 2.5,
        // highlight: slightly slimmer than the line box, like a marker stroke, so tight display
        // headings don't get the line above/below painted over
        padding: type === "circle" ? [6, 7] : type === "highlight" ? [-Math.round(parseFloat(getComputedStyle(target).fontSize) * 0.12), 4] : underPad(target),
        iterations: type === "circle" ? 1 : 2,
        multiline: type === "underline" || type === "highlight",
      });
    };

    const show = (wait) => {
      clearTimeout(timer);
      const t0 = performance.now();
      const tryShow = () => {
        // wait for the heading's word reveal to land (max 3s), so the mark is drawn where the words end up
        if (!settled(heading) && performance.now() - t0 < 3000) return (timer = setTimeout(tryShow, 120));
        if (!note) note = make();
        note.show();
        shown = true;
      };
      timer = setTimeout(tryShow, wait);
    };
    const hide = () => {
      clearTimeout(timer);
      if (note && shown) note.hide();
      shown = false;
    };

    // Rough Notation only re-measures on window resize (its ResizeObserver watches the inline mark,
    // which never reports). Text can reflow without one: the web font swapping in, the phone's text
    // size setting, content above changing width. Redraw (without animating) when the heading's box
    // changes or once the fonts are in, so the lines follow the words.
    const refresh = () => note && shown && note.refresh();
    if ("ResizeObserver" in window) new ResizeObserver(refresh).observe(heading);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

    if (still) return show(0); // reduced motion: static marks, no replay

    let first = true;
    new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (e.isIntersecting && e.intersectionRatio >= 0.6) {
          if (!shown) show(first ? 350 : 150);
          first = false;
        } else if (!e.isIntersecting) hide();
      },
      { threshold: [0, 0.6] }
    ).observe(heading);
  });
}

/* ------------------------------------------------------------------ */
/* Lottie illustrations                                                */
/* ------------------------------------------------------------------ */
// Markup: <div data-lottie="path/to/anim.json" data-lottie-speed="0.7" data-lottie-still="120"></div>
// Plays slowly on a loop while visible, pauses off-screen. Reduced motion: one still frame.
let lottieLib = null;
const loadLottie = () => (lottieLib = lottieLib || import(chunk("lottie.min.js")).then((m) => m.default));

export function initLotties() {
  const boxes = document.querySelectorAll("[data-lottie]");
  if (!boxes.length || !("IntersectionObserver" in window)) return;
  const still = reduceMotion();

  boxes.forEach((box) => {
    let anim = null;
    let loading = false;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[entries.length - 1].isIntersecting;
        if (visible && !anim && !loading) {
          loading = true;
          loadLottie()
            .then((lottie) => {
              anim = lottie.loadAnimation({
                container: box,
                renderer: "svg",
                loop: !still,
                autoplay: false,
                path: box.dataset.lottie,
                rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true },
              });
              anim.setSpeed(parseFloat(box.dataset.lottieSpeed || "0.7"));
              anim.addEventListener("DOMLoaded", () => {
                box.classList.add("is-ready");
                if (still) anim.goToAndStop(parseFloat(box.dataset.lottieStill || "0"), true);
                else if (box.dataset.visible === "1") anim.play();
              });
            })
            .catch(() => {});
        }
        box.dataset.visible = visible ? "1" : "0";
        if (anim && !still) visible ? anim.play() : anim.pause();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(box);
  });
}
