#!/usr/bin/env node
/*
 * Cache-busting for the JS bundles. js/* is cached for a day (_headers), so after a deploy a
 * returning visitor could get new HTML with yesterday's script. This stamps every page's
 * <script>/<link rel=modulepreload> to the bundles with ?v=<hash of all built JS>; the lazy
 * chunks (vanta-net, lottie) pick the same ?v= up from the bundle's own URL (see extras.js).
 * Runs after `npm run build:motion`.
 */
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");

const root = path.join(__dirname, "..");
const built = ["motion.min.js", "products-motion.min.js", "vanta-net.min.js", "lottie.min.js"];
const h = crypto.createHash("sha1");
built.forEach((f) => h.update(fs.readFileSync(path.join(root, "js", f))));
const v = h.digest("hex").slice(0, 10);

const pages = ["index.html", "products/stockfolio.html", "products/billfolio.html", "products/rentfolio.html", "layanan/pembuatan-website.html", "layanan/identitas-merek.html", "layanan/pembuatan-aplikasi-mobile.html", "layanan/digital-marketing.html", "layanan/fotografi-videografi.html", "404.html"];
pages.forEach((p) => {
  const file = path.join(root, p);
  const src = fs.readFileSync(file, "utf8");
  const out = src.replace(/((?:\.\.\/)?js\/(?:products-)?motion\.min\.js)(\?v=[0-9a-f]+)?(?=")/g, `$1?v=${v}`);
  if (out !== src) fs.writeFileSync(file, out);
});
console.log("stamped bundles with ?v=" + v);
