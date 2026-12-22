/*
 * Card tilt + spotlight (mouse/trackpad only; the caller skips touch and reduced motion).
 *
 *  - Tilt: image cards lean towards the cursor (max ~6deg). Driven by CSS variables on the
 *    element, so entrance animations (inline transform) and CSS hover lifts never fight it.
 *  - Spotlight: a soft radial light follows the cursor inside text cards, dark process
 *    sections and the blue CTA box. Pure background-image, no extra elements.
 *  - Service hero mockup (.svc-hero-visual): the two shots tilt as layers at different depths
 *    (the transforms live in css/layanan.css and read --tx / --ty).
 */

const TILT = [
  "#produk article", // homepage product cards
  // homepage "Proyek lainnya" + service-page project examples; never the sticky stacked
  // portfolio cards, which already scale/dim with the scroll
  "#work .card:not([data-stack-card])",
].join(",");

const SPOT_LIGHT = [".poin-service", "#about .grid > [data-reveal]"].join(",");
const SPOT_DARK = ["#system", "#proses"].join(",");
const SPOT_CTA = ".div-cta";

const CSS = `
@property --fx-a{syntax:'<number>';inherits:false;initial-value:0}
.fx-tilt{transform:perspective(1000px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transform-style:preserve-3d;
  transition:transform .6s cubic-bezier(.22,1,.36,1),translate .3s ease,box-shadow .3s ease}
.fx-tilt.is-tilting{transition:transform .18s ease-out,translate .3s ease,box-shadow .3s ease}
.fx-spot.fx-spot{background-image:radial-gradient(var(--fx-r,380px) circle at var(--fx-x,50%) var(--fx-y,50%),rgba(var(--fx-c),calc(var(--fx-a) * var(--fx-k))),transparent 70%);
  transition:background-color .2s ease,--fx-a .4s ease}
.fx-spot.is-lit{--fx-a:1}
.fx-spot--light{--fx-c:0,82,255;--fx-k:.075}
.fx-spot--dark{--fx-c:126,162,255;--fx-k:.15;--fx-r:560px}
.fx-spot--cta{--fx-c:255,255,255;--fx-k:.16;--fx-r:460px}
`;

export function initCardFx() {
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  // Tilt ------------------------------------------------------------------
  document.querySelectorAll(TILT).forEach((el) => {
    el.classList.add("fx-tilt");
    let raf = 0;
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add("is-tilting");
        el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
      });
    });
    el.addEventListener("pointerleave", () => {
      cancelAnimationFrame(raf);
      el.classList.remove("is-tilting");
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    });
  });

  // Service hero mockup: layered tilt ---------------------------------------
  document.querySelectorAll(".svc-hero-visual").forEach((el) => {
    let raf = 0;
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
        el.classList.add("is-tilting");
        el.style.setProperty("--tx", x.toFixed(3));
        el.style.setProperty("--ty", y.toFixed(3));
      });
    });
    el.addEventListener("pointerleave", () => {
      cancelAnimationFrame(raf);
      el.classList.remove("is-tilting");
      el.style.removeProperty("--tx");
      el.style.removeProperty("--ty");
    });
  });

  // Spotlight ---------------------------------------------------------------
  const spot = (el, kind) => {
    el.classList.add("fx-spot", `fx-spot--${kind}`);
    let last = null;
    let raf = 0;
    const place = () => {
      raf = 0;
      if (!last) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--fx-x", `${Math.round(last.x - r.left)}px`);
      el.style.setProperty("--fx-y", `${Math.round(last.y - r.top)}px`);
    };
    const queue = () => raf || (raf = requestAnimationFrame(place));
    // the section scrolls under a still cursor: keep the light where the cursor is
    const onScroll = () => last && queue();
    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      last = { x: e.clientX, y: e.clientY };
      place();
      el.classList.add("is-lit");
      window.addEventListener("scroll", onScroll, { passive: true });
    });
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      last = { x: e.clientX, y: e.clientY };
      if (!el.classList.contains("is-lit")) el.classList.add("is-lit");
      queue();
    });
    el.addEventListener("pointerleave", () => {
      el.classList.remove("is-lit");
      window.removeEventListener("scroll", onScroll);
    });
  };
  document.querySelectorAll(SPOT_LIGHT).forEach((el) => spot(el, "light"));
  document.querySelectorAll(SPOT_DARK).forEach((el) => spot(el, "dark"));
  document.querySelectorAll(SPOT_CTA).forEach((el) => spot(el, "cta"));
}
