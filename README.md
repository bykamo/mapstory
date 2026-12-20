<p align="center">
  <img src="assets/brand-icon.svg" alt="Logo MapStory" width="96" height="96">
</p>

<h1 align="center">MapStory</h1>

<p align="center">
  Ubah riwayat perjalanan Google Maps Timeline menjadi video peta animasi.<br>
  <a href="https://bykamo.github.io/mapstory/"><strong>Coba langsung di bykamo.github.io/mapstory</strong></a>
</p>

Unggah file ekspor Timeline kamu, pilih periode dan gaya visual, lalu ekspor videonya — semua diproses lokal di browser, tanpa akun dan tanpa server.

## Fitur

- Impor Google Maps Timeline JSON (`semanticSegments` atau `timelineObjects`) lewat pemilih file atau drag-and-drop
- Animasi rute di globe 3D dengan HUD perjalanan: kode rute, progres segmen, tanggal, dan jarak tempuh
- Rasio video 9:16, 1:1, dan 16:9 — kualitas 1080p atau 720p, durasi otomatis atau manual
- Ekspor MP4/H.264 (siap upload Reels/TikTok), otomatis fallback ke WebM di browser yang tidak mendukung MP4
- Beberapa gaya peta dan kendaraan (pesawat, mobil, kereta, kapal), warna rute bisa diatur
- Basemap vektor dari [OpenFreeMap](https://openfreemap.org) — gratis, tanpa API key

## Cara pakai

1. Buka [bykamo.github.io/mapstory](https://bykamo.github.io/mapstory/)
2. Pilih file ekspor Google Maps Timeline berformat JSON (panduan mengambilnya ada di dalam aplikasi)
3. Atur periode, judul, rasio, dan tampilan
4. Klik **Ekspor**, videonya terunduh ke perangkatmu

## Privasi

Isi file Timeline diproses langsung di browser dan tidak pernah diunggah ke mana pun. Yang terkirim ke OpenFreeMap hanya permintaan tile peta untuk area yang sedang ditampilkan. Library dan font dimuat dari CDN, jadi koneksi internet tetap diperlukan saat pertama membuka aplikasi.

## Teknologi

HTML/CSS/JavaScript vanilla, [MapLibre GL JS](https://maplibre.org) dengan basemap OpenFreeMap (skema OpenMapTiles), [Turf.js](https://turfjs.org) untuk perhitungan geodesik, ikon [Lucide](https://lucide.dev), ekspor video lewat Canvas `captureStream()` + `MediaRecorder`.

## Menjalankan lokal

Aplikasi ini statis, cukup sajikan foldernya dengan server statis apa pun:

```bash
npx serve .
```

Lalu buka alamat lokal yang ditampilkan. Tes kontrak UI:

```bash
node --test test/ui-contract.test.js
```

## Atribusi peta

Basemap © [OpenFreeMap](https://openfreemap.org) © [OpenMapTiles](https://www.openmaptiles.org/) — data dari [OpenStreetMap](https://www.openstreetmap.org/copyright).
