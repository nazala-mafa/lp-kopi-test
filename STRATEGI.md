# Strategi Duplikasi — Animated Coffee Landing Page

Referensi: Pinterest pin "Animated Coffee Shop UI UX Website Landing Page Animation Design" (video 10,6 detik).

## 1. Analisis referensi (dari frame video)

**Layout:** satu layar penuh (hero slider), dibagi dua 50/50.
- **Kiri — panel foto:** flat lay dari atas (top-down). Cangkir putih di tengah, sendok kecil di kiri berisi bubuk/biji, biji kopi berserakan, satu daun kering di kanan atas. Warna latar berubah per produk.
- **Kanan — panel teks:** latar krem `#E9E4DD`, counter `01 / 05`, judul serif besar (mis. "Latte"), deskripsi 2–3 baris, tombol emas-cokelat "ORDER NOW".
- **Tengah (garis pemisah):** navigasi 5 titik warna (swatch per kopi: abu muda, tan, hitam, cokelat, cokelat tua). Yang aktif diberi ring.
- **Header:** logo + "coffee flavours" kiri atas; ikon sosmed (f, ig, yt) kanan atas. Teks copyright vertikal di kiri bawah. Panah ↑↓ di kanan bawah.

**Slide yang terlihat:** 01 Latte → 02 Macchiato → 03 Black Coffee → 04 Espresso → 05 (tidak tertangkap, kita isi Cappuccino).

**Animasi:**
1. Panel foto: slide **vertikal** — foto baru naik dari bawah sambil mendorong foto lama ke atas (~0.9 detik, ease-in-out). Saat transisi, keduanya terlihat terbelah horizontal.
2. Teks kanan: judul & deskripsi keluar (fade + geser ke atas), lalu yang baru masuk dengan stagger ~80 ms.
3. Counter berganti angka; dot aktif berpindah dengan ring yang mengecil/membesar.
4. Autoplay ~2,2 detik per slide, juga bisa scroll/wheel, klik dot, dan panah.

**Kunci kenapa terlihat mulus:** komposisi foto **identik** di semua slide (posisi cangkir, sendok, biji sama); yang berubah hanya isi cangkir + warna latar. Jadi asset HARUS dibuat konsisten.

## 2. Strategi

| Langkah | Siapa | Output |
|---|---|---|
| 1. Generate 1 foto "master" (Latte) | Kamu di Google AI Studio | `latte.png` |
| 2. Pakai master sebagai referensi, **edit** jadi 4 varian (bukan generate baru) | Kamu di AI Studio | `macchiato.png`, `black.png`, `espresso.png`, `cappuccino.png` |
| 3. (Opsional) Logo + video uap kopi | AI Studio (Veo) | `logo.png`, `steam.mp4` |
| 4. Build landing page HTML/CSS/JS (GSAP atau CSS murni) | Saya | `index.html` |

**Model yang dipakai di AI Studio:**
- Gambar: **Gemini Image ("Nano Banana")** — bisa image editing dengan referensi, cocok untuk menjaga konsistensi. Imagen bagus untuk master tapi tidak bisa edit dari referensi.
- Video (opsional): **Veo**.

**Spesifikasi file:** rasio **1:1** (panel kiri ~8:9, dipotong `object-fit: cover`), minimal 1536 px, simpan ke folder `assets/` di project ini dengan nama persis seperti di tabel.

**Catatan:** jangan pakai nama/logo dari referensi. Pakai nama brand kamu sendiri (ganti `[NAMA BRAND]` di bawah).

## 3. Prompt untuk Google AI Studio

### Prompt 1 — Master: Latte (generate baru)
```
Top-down flat lay product photograph of coffee, shot directly from above (90° overhead), square 1:1 composition.

Center: a round white ceramic cup with a small handle pointing right, on a matching white saucer-less surface, filled with a creamy latte with smooth pale beige milk foam and a tiny bubble texture. The cup sits exactly in the center of the frame and fills about 35% of the frame width.

Left of the cup: a slim silver teaspoon placed vertically, its bowl at the bottom holding a small heap of ground coffee.
Scattered around: 6–8 roasted coffee beans spaced naturally (two upper-left, two lower-center, two lower-right).
Upper-right: one small dried autumn leaf in warm orange.

Background: seamless matte surface in soft warm light grey (#D9D6D2), with a subtle diagonal soft shadow band from a window across the upper-left.
Lighting: soft natural daylight from the upper left, gentle soft shadows to the lower right.
Style: minimalist, editorial, premium café branding, muted warm tones, high detail, photorealistic, sharp focus, no text, no logo, no hands, no people.
```

### Prompt 2–5 — Varian (upload `latte.png` sebagai referensi, lalu jalankan masing-masing)

Paragraf pembuka sama untuk keempatnya:
```
Edit the attached image. Keep the exact same camera angle, framing, cup position and size, spoon position, coffee bean positions and lighting direction. Only change what is described below. No text, no logo, photorealistic.
```
Lalu tambahkan sesuai varian:

**Macchiato** → `macchiato.png`
```
Change the cup contents to a caramel macchiato: light brown espresso-stained milk foam with soft marbled caramel swirls. Change the background to warm sand beige (#D8C3AE). Replace the dried leaf with a small cinnamon stick.
```

**Black Coffee** → `black.png`
```
Change the cup contents to black coffee: dark, glossy, almost black liquid with a few small bubbles near the center. Change the background to cool sage grey (#A7ADA6). Replace the dried leaf with one dark green dried leaf.
```

**Espresso** → `espresso.png`
```
Change the cup contents to a fresh espresso with thick hazelnut-brown crema and fine tiger-striping. Change the background to dusty rose taupe (#C9B6AC). Make the dried leaf a deeper reddish brown.
```

**Cappuccino** → `cappuccino.png`
```
Change the cup contents to a cappuccino with thick white microfoam and a light dusting of cocoa powder in the center. Change the background to warm mocha brown (#8C6A55). Keep the dried leaf but make it golden.
```

> Tips konsistensi: kalau hasil edit menggeser posisi cangkir, ulangi dengan menambahkan "Do not move or resize any object." Pilih hasil yang posisinya paling sama dengan master — ini yang bikin transisi slide terlihat mulus.

### Prompt 6 — Logo (opsional)
```
Minimal flat logo mark for a coffee brand: two overlapping coffee beans forming a simple abstract shape, solid dark espresso brown (#2B211C) on a pure white background, vector style, centered, no text, no gradients, no shadows.
```

### Prompt 7 — Video uap (opsional, Veo, dari `latte.png`)
```
Animate this image: very subtle, slow wisps of steam rising from the cup, faint and realistic. The camera is completely static. Nothing else moves. Seamless 5-second loop.
```

## 4. Yang saya kerjakan setelah asset siap
- `index.html` satu file (HTML + CSS + JS, GSAP via CDN).
- Font: **Playfair Display** (judul) + **Inter** (body) dari Google Fonts.
- Warna: krem `#E9E4DD`, teks `#2B211C`, tombol `#B8925E`.
- Animasi sesuai bagian 1, plus responsif mobile (panel foto di atas, teks di bawah) dan `prefers-reduced-motion`.
