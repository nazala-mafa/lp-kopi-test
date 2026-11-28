# Rasa Kopi — Landing Page Kopi Beranimasi

Landing page statis untuk brand kopi fiktif **Rasa Kopi**, dibangun dengan HTML, SCSS, dan JavaScript murni (tanpa framework).

## Halaman

| File | Isi |
|---|---|
| `index.html` | Beranda: hero, produk unggulan, tentang kami, produk terlaris, banner diskon, footer. Animasi reveal saat scroll + dukungan Lottie (`lottie-web` via CDN). Desain mengacu ke `pre-produksi/`. |
| `menu.html` | Slider menu kopi layar penuh (Latte, Macchiato, Black Coffee, Espresso, Cappuccino) dengan transisi gambar berlapis, autoplay, navigasi titik/panah/scroll. |

## Struktur

```
├── index.html, menu.html
├── scss/            # sumber gaya
│   ├── home.scss    # entry beranda → partial di scss/home/
│   └── menu.scss    # entry menu → partial _*.scss
├── css/             # hasil kompilasi SCSS (home.css, menu.css)
├── js/              # home.js, menu.js
├── assets/          # gambar beranda, layer menu, animasi Lottie
├── pre-produksi/    # gambar referensi desain
└── STRATEGI.md      # analisis referensi & prompt pembuatan aset
```

## Menjalankan

```bash
npm install        # pasang sass
npm run build      # kompilasi scss/ → css/
npm run watch      # kompilasi otomatis saat file berubah
npm run serve      # server lokal di http://localhost:8080
```

Buka `http://localhost:8080/` untuk beranda dan `http://localhost:8080/menu.html` untuk slider menu.

## Catatan

- Animasi menghormati `prefers-reduced-motion`.
- Folder `assets/layers/` adalah area staging ekspor dan tidak ikut di-commit.
- Detail analisis desain dan prompt aset AI ada di [`STRATEGI.md`](STRATEGI.md).
