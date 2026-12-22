# Overkreatif website: catatan untuk Claude

## Proyek & alur kerja
- **Situs statis.** Live di **https://overkreatif.com** (tanpa www), hosting **Cloudflare Pages** (auto-deploy dari `main`). Pindah dari Netlify Des 2026 karena kredit build Netlify habis.
- **URL tanpa `.html`:** Cloudflare Pages mengalihkan `/x.html` → `/x`, jadi canonical, og:url, JSON-LD, sitemap, llms.txt, dan link internal semuanya pakai URL tanpa `.html` (misalnya `layanan/pembuatan-website`, `../`). Halaman baru juga begitu. Pengecualian: `google2c7c9d99afbae58d.html` (verifikasi Search Console).
- **Redirect:** `www.overkreatif.com` → domain utama lewat Redirect Rule di dashboard Cloudflare (bukan file). `overkreatif.netlify.app` → domain utama dilayani deploy terakhir di Netlify (site Netlify jangan dihapus, build-nya dimatikan). Tidak ada `_redirects` lagi.
- **Deploy:** Cloudflare Worker `overkreatif` (static assets, Workers Builds: branch `main`, deploy `npx wrangler deploy`, root `/`). Konfigurasinya di `wrangler.jsonc` (di-commit; `not_found_handling: "404-page"` supaya `404.html` dipakai). `.assetsignore` menyembunyikan file non-publik (CLAUDE.md, tools/, js/src/, config build); tambahkan ke situ kalau ada file sumber baru. Netlify: auto publishing dikunci di deploy PR #37.
- **Alur:** reset branch kerja ke `origin/main` → commit → push → PR → merge. User biasanya minta "bikin PR terus merge".
- **GitHub:** PR dan merge lewat `gh api` REST, misalnya `gh api repos/gilbertusnico/overkreatif/pulls -f title=... -f head=... -f base=main` lalu `gh api -X PUT .../pulls/N/merge -f merge_method=merge`.
- **Environment cloud "overkreatif":** boleh akses `overkreatif.com`, `www.overkreatif.com`, dan `overkreatif.netlify.app`, jadi Lighthouse bisa dijalankan ke situs live. Host lain (googletagmanager, pagespeed.web.dev) diblokir, dan API PageSpeed sering kena kuota 429.
- **Gaya komunikasi:** Bahasa Indonesia santai ("gw/lu"). Copy website pakai "kamu", santai tapi profesional.
- **Desain jangan diubah tanpa diminta.** Animasi dan peningkatan boleh. Untuk fitur besar, user sering minta diskusi dulu ("jgn eksekusi dulu"): kasih opsi + rekomendasi, tunggu keputusan.

## Struktur & build
- **`index.html`:** Tailwind v4 prebuilt → `styles.css` (`npm run build:css`). Banyak `<style>` inline di `<head>`.
- **Halaman layanan (`layanan/*.html`):** pakai `styles.css` homepage (Tailwind v4; `tailwind.config.cjs` content mencakup `layanan/*.html`) + **`css/layanan.css`** (salinan gaya homepage yang dipakai: header, menu mobile, motion, proses, CTA, footer, plus layout halaman layanan). Homepage tetap pakai `<style>` inline-nya sendiri. Bundle JS: `../js/motion.min.js`. Sudah ada: `pembuatan-website.html` (hero + breadcrumb, jenis website, yang kamu dapat, alur, contoh proyek SJM/Kordate + link produk, FAQ, layanan terkait, CTA; JSON-LD WebPage/Service/BreadcrumbList/FAQPage) dan `identitas-merek.html` (struktur sama; contoh proyek Colitte/Jalenta besar + Jayantaka/PDSA kecil, tanpa baris produk). FAQ identitas merek sudah dikonfirmasi user: jumlah revisi disepakati di awal, file AI/SVG/PDF/PNG sesuai request, hak cipta logo pindah penuh ke klien setelah pelunasan. `pembuatan-aplikasi-mobile.html` (struktur sama; contoh proyek Find Contact & Landmark Master, keduanya **hanya desain**, gambar 700px; ikon tambahan `icon-gamepad`/`icon-rocket` di sprite halaman ini). Info yang dikonfirmasi user: bisa native tapi disarankan Flutter, dibantu sampai rilis Play Store/App Store, maintenance & garansi didiskusikan, backend/panel admin sesuai diskusi, game sesuai request (pakai istilah "Game"), produk sendiri belum punya app mobile. `digital-marketing.html` (struktur sama, tapi belum ada contoh proyek: hero pakai ilustrasi HTML/CSS `.dm-*` di `css/layanan.css` (kartu laporan kampanye + feed, tanpa angka), og:image pakai `img/portofolio-all.png`, section contoh proyek diganti "Yang kami pantau" `#pantau`). Dikonfirmasi user: iklan Meta/Google/TikTok, kelola medsos, SEO/konten blog, konten feed & Reels; **tidak** ada KOL, email, atau WA marketing; budget iklan dibayar klien langsung ke platform; laporan rutin mingguan/bulanan berupa file; bisa per kampanye; akun tetap atas nama klien; tidak menjanjikan angka, KPI disepakati di awal. `fotografi-videografi.html` (struktur sama, tanpa contoh proyek: hero pakai ilustrasi `.fv-*` (jendela bidik kamera + album) di wrapper `dm-visual`, section contoh proyek diganti "Biar hari H lancar" `#persiapan`; latar motif kamera per section: lensa + sudut jendela bidik di hero, pita film di `#jenis`, grid 3×3 + kotak fokus `[data-focus-lock]` di `#fitur`, info kamera + aperture di `#proses`, polaroid di `#persiapan`, bokeh di CTA). **Latar per layanan:** tiap halaman layanan boleh punya motif sendiri dengan pola `.svc-bg-host` (section) + `.svc-bg` (layer di belakang konten) di `css/layanan.css`; parallax pakai `[data-parallax]`, `[data-parallax-x]`, `[data-parallax-rot]` (motion.js, gerakan dibagi dua di HP). Sudah ada: Foto & Video, dan Website (`.wb-*`: grid titik + wireframe browser di hero, baris kode geser di `#jenis`, kolom layout + kotak seleksi "Fill × Hug" di `#fitur`, teks terminal + `</>` di `#proses`, komponen UI melayang di `#work`, simbol kode di CTA), dan Identitas Merek (`.im-*`: grid konstruksi logo (lingkaran berputar) di belakang mockup + anchor pen tool di hero, bentuk geometris di `#jenis`, palet warna + "Aa" + kotak "clear space" `[data-focus-lock]` di `#fitur`, catatan guideline + glyph "Aa" di `#proses`, kurva bezier di `#work`, bentuk melayang di CTA), dan Aplikasi Mobile (`.ap-*`: outline HP berputar di belakang mockup + ikon app di hero, grid ikon home screen + HP miring di `#jenis`, status bar "9:41" + kartu notifikasi + lingkaran tap `[data-focus-lock]` di `#fitur`, catatan build/rilis (pakai `.im-note`) + outline HP di `#proses`, gesture swipe di `#work`, ikon app melayang di CTA), dan Digital Marketing (`.mk-*`, tanpa angka: grafik garis di hero + lingkaran target berputar di belakang ilustrasi, bubble reaksi (hati/like/komentar) + "#" di `#jenis`, grafik batang + kursor + bidikan `[data-focus-lock]` di `#fitur`, catatan platform/KPI/laporan/akun (pakai `.im-note`) + grafik samar di `#proses`, garis tren putus-putus di `#pantau`, ikon melayang di CTA). **FAQ** di kelima halaman layanan juga punya motif tipis (`.faq-m--l` / `.faq-m--r` di sisi kiri & kanan, khas tiap layanan; di HP nyaris tak terlihat). Rencana motif lain: keamanan = gembok/biner. Dikonfirmasi user: saat ini foto & video **wedding dan event**, plus mencoba **foto produk**; **tidak** ada company profile, makanan, atau iklan; lokasi biasanya di tempat klien; revisi & lama pengerjaan sesuai diskusi; file yang diterima termasuk footage asli; hasil bebas dipakai klien dan boleh dipakai Overkreatif untuk portofolio; judul fokus "mengabadikan momen", bukan iklan/produk. **Belum dikonfirmasi:** apakah editing/retouch/color grading termasuk, jadi copy cuma bilang "diolah". Halaman baru: salin struktur ini, tambahkan ke `sitemap.xml`, `llms.txt`, daftar `pages` di `tools/stamp-assets.js`, link "Selengkapnya" di kartu layanan homepage, dan link di kolom Layanan footer.
- **`products/stockfolio.html`:** CSS hasil build Lovable (`products/style.css`), **jangan di-build ulang**.
- **`products/billfolio.html`, `products/rentfolio.html`:** Tailwind v3 → `products/billfolio.css` & `rentfolio.css` (`npm run build:products-css`). Link CSS harus tetap **sebelum** `<style>` halaman.
- **JS** (esbuild, `npm run build:motion`):
  - Setelah build, `tools/stamp-assets.js` otomatis menambah `?v=<hash semua JS>` ke `<script>`/`modulepreload` di semua halaman (daftar `pages` di skrip itu).
  - **Selalu commit semua HTML itu setelah build**, karena hash-nya berubah di semua halaman.
  - File JS:
    - `js/src/motion.js` → `js/motion.min.js` (homepage)
    - `js/src/products-motion.js` → `js/products-motion.min.js` (3 halaman produk)
    - `js/src/fx.js`: ikon draw (`drawInView`, digambar ulang tiap kali masuk layar), ripple, `scramble` (menghitung baris dari line box teks, bukan tinggi kotak)
    - `js/src/lightbox.js`: lightbox + kursor "Lihat"
    - `js/src/extras.js`: `heroNet` (Vanta NET, mulai setelah interaksi pertama, 30fps, mask per halaman), `initNotes` (Rough Notation `[data-annotate]`, `data-annotate-sm`, lingkaran → garis bawah di <640px), `initLotties` (`[data-lottie]`)
    - `js/src/vanta-net.js` → `js/vanta-net.min.js` (Vanta + three r134 yang dipangkas, `VertexColors: true`)
    - `js/src/lottie.js` → `js/lottie.min.js` (lottie_light)
    - `js/src/xmas.js`: tema Natal, **otomatis aktif 1 Des – 6 Jan** (tanggal lokal pengunjung; tes dengan `?xmas=1` / `?xmas=0`). Isinya: salju ringan (canvas fixed, 30/16 butir, 30fps, mulai setelah load), topi Santa SVG yang jatuh ke logo header lalu goyang (goyang lagi saat hover), embun beku di atas hero (`[data-net-color]`), warna NET hero lebih dingin (`icy()`), dan `xmasOn` dipakai footer-city (salju di atap & tanah, lampu kelap-kelip, topi di bola). Reduced motion: tanpa salju, topi diam. Dipanggil dari `motion.js` & `products-motion.js`.
    - `js/src/cards-fx.js`: tilt + spotlight kartu (hanya mouse; dipanggil dari `motion.js` di blok `canHover`, jadi otomatis mati di layar sentuh & reduced motion). Tilt: kartu produk homepage, "Proyek lainnya", contoh proyek layanan (**bukan** kartu portofolio bertumpuk), plus mockup hero layanan berlapis (`--tx`/`--ty` di `.svc-shot` di `css/layanan.css`). Spotlight: kartu layanan (`.poin-service`), bento Tentang, section proses gelap (`#system`/`#proses`), kotak CTA. CSS-nya disuntik dari JS. Halaman produk punya tilt/spotlight sendiri di `products-motion.js`.
    - `js/src/footer-city.js`: animasi footer "Kota Digital" (canvas, maks 60fps; bola AI jalan sendiri, **tidak** ikut kursor; klik/tap bikin loncat; tinggi bola mengikuti tanah yang dihaluskan), dipasang lewat `[data-city]` di semua footer
- **Lottie:** dibuat sendiri dengan `tools/lottie/build.py` → `products/assets/lottie/*.json` dan `img/lottie/services-journey.json`.
- **Gambar:**
  - Logo klien: `img/clients/*.webp` (sudah dipotong dan diseragamkan bobot visualnya; Kian Photomorphosis di posisi pertama).
  - Portofolio unggulan: `img/work/*-840/1400/1672.webp`.
  - Produk: `products/assets/*-800/1400/2000.webp`. PNG asli dipertahankan untuk og:image/schema.
- **Cache (`_headers`, format sama di Cloudflare Pages):** gambar 7 hari, `js/*` 1 hari. Karena itu wajib ada cache-busting `?v=`.

## Konvensi animasi
- Elemen hanya disembunyikan saat `<html>` punya `.motion-ready` (index) / `.pm-ready` (produk). Class ini diset script inline, dilewati saat reduced motion, dan dicabut kalau bundle gagal dimuat dalam 3 detik.
- Wrapper `animate()` menunda `.then()` 2 frame. Pembersihan style inline harus lewat `.then()` wrapper itu.
- Judul di-split per kata. Setelah kata mendarat, masker dibuat `overflow: visible`.
- Reduced motion selalu dihormati: animasi jadi frame diam atau langsung tampil. Lightbox dan menu tetap berfungsi.
- Efek berat (Vanta, footer canvas, Lottie) hanya jalan saat terlihat atau setelah interaksi, supaya skor PageSpeed aman.

## Layanan
- **6 layanan** (Des 2026): Identitas Merek, Pengembangan Website, Aplikasi Mobile, Digital Marketing, Pengujian Keamanan Siber, Fotografi & Videografi. **Solusi AI sudah dihapus** dari semua halaman (kartu, footer, layanan terkait, FAQ, JSON-LD, llms.txt) karena user belum menentukan penawarannya; jangan dimunculkan lagi tanpa diminta. Fitur AI di produk BillFolio tetap ada.

## Fitur yang sudah ada (ringkas)
- **Homepage:**
  - Hero full-bleed + NET. Di ≥1280×820, hero + strip klien mengisi satu layar. ≥1536px judul 3.85rem; ≥2200px kontainer 1640px.
  - Marquee logo klien.
  - Portofolio: 4 kartu bertumpuk (sticky + scale/dim dari scroll) + grid "Proyek lainnya".
  - Layanan: Lottie di kolom intro yang sticky.
  - "Proses Kami" di-pin di desktop.
  - FAQ, footer animasi.
- **Produk:** hero 3D + NET, badge hero, lightbox screenshot, nav indicator, Lottie di section fitur, footer animasi.
- **Breakpoint tablet:** header mobile (hamburger) dipakai sampai **1024px** (tombol & `.mnav` pakai `min-[1025px]:hidden`, bukan `lg:hidden`, supaya di 1024 tidak kosong). Alur proses versi vertikal dipakai di bawah 1024px; footer 2 kolom di 768–1023px.
- **Menu mobile:** keempat halaman satu gaya (baris + chevron, animasi stagger, backdrop redup, CTA tombol).
- **Font:** fallback Nunito yang ukurannya disamakan (Arial/Roboto) di index & StockFolio, untuk mengurangi CLS.
- **Sitemap & llms.txt:** `lastmod` di `sitemap.xml` diisi tanggal konten halaman benar-benar berubah (stamp `?v=` saja tidak dihitung); tanpa changefreq/priority. `llms.txt` (Inggris) berisi ringkasan agensi, produk, dan FAQ; perbarui kalau ada halaman atau fitur baru.
- **Halaman 404 (`404.html`):** shell halaman layanan, noindex, tanpa canonical/OG. Disajikan di path mana pun, jadi **semua path di file ini absolut** (`/styles.css`, `/layanan/...`), bukan `../`. Ikut di `pages` stamp-assets dan `content` Tailwind.
- **Breadcrumb:** halaman produk punya `BreadcrumbList` (Overkreatif > Nama Produk), dirujuk dari WebPage lewat `breadcrumb`.
- **JSON-LD:** daftar produk di homepage berupa ListItem (position/name/url), **tanpa tipe Product** (Google mewajibkan harga/rating untuk Product). Halaman produk memakai SoftwareApplication.

## Cara tes
- Playwright (Chromium terpasang) dan Lighthouse 12.6.1 dengan server gzip lokal (express + compression).
- Hal yang biasa dicek:
  - error JS
  - geser horizontal di 320px / iPhone / Pixel / iPad / 1280–2560px
  - teks terpotong
  - reduced motion
  - JSON-LD valid
- Untuk WebGL di headless pakai `--use-gl=angle --use-angle=swiftshader`.

## Menunggu data dari user
- **Harga produk**, untuk `offers` di SoftwareApplication. **Jangan pernah mengarang rating atau ulasan.**
- Deskripsi singkat per proyek portofolio, dan gambar besar untuk 4 proyek kecil (sekarang 700px).
- **Opsional:** gambar hero homepage versi HP yang lebih kecil, untuk LCP live (~2.8s).
