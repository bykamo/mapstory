# MapStory

[![WebM output](https://img.shields.io/badge/output-WebM-AE5B35?style=flat-square)](https://developer.mozilla.org/docs/Web/API/MediaRecorder)
[![Privacy](https://img.shields.io/badge/privacy-local%20in%20browser-44613B?style=flat-square)](#privasi)
[![Input](https://img.shields.io/badge/input-Google%20Maps%20Timeline%20JSON-4F83CC?style=flat-square)](#format-input)
[![Map](https://img.shields.io/badge/map-MapLibre%20%2B%20PMTiles-2F6F73?style=flat-square)](#teknologi)
[![UI contract](https://img.shields.io/badge/UI%20contract-Node%20test-302418?style=flat-square)](#verifikasi)

MapStory adalah aplikasi web statis untuk mengubah ekspor Google Maps Timeline JSON pribadi menjadi video peta animasi. Unggah data perjalanan, pilih periode, atur gaya visual, lihat pratinjau globe 3D, lalu ekspor video WebM langsung dari browser.

## Fitur

- Mengimpor Google Maps Timeline JSON melalui pemilih file atau drag-and-drop.
- Memproses file secara lokal di browser tanpa akun, backend, atau penyimpanan cloud.
- Mendukung struktur legacy `timelineObjects`, modern `semanticSegments`, koordinat E7/float/string `geo:`, dan lintasan `timelinePath`.
- Memvisualkan rute great-circle pada globe 3D dengan HUD perjalanan dan marker kendaraan.
- Membaca basemap vektor Protomaps dari arsip `tiles/indonesia.pmtiles` yang disajikan oleh origin aplikasi.
- Mendukung rasio video `9:16`, `1:1`, dan `16:9`; kualitas `1080p (30 fps)` atau `720p`; serta durasi otomatis atau manual.
- Menyediakan gaya peta Flighty Dark, 3D Satellite, Voyager Atlas, dan Positron Light.
- Menyediakan kontrol kamera, kendaraan (mobil, kereta, kapal, panah, pesawat), ukuran kendaraan, warna rute, playback, seek, mulai ulang, dan pembatalan ekspor.
- Menjaga atribusi penyedia peta pada kontrol pratinjau maupun video hasil ekspor.

## Cara Menggunakan

1. Letakkan arsip basemap Protomaps vektor di `tiles/indonesia.pmtiles`.
2. Buka `index.html` melalui server statis lokal.
3. Pilih file ekspor Google Maps Timeline berformat JSON.
4. Setelah file valid diproses, pratinjau akan memulai animasi rute.
5. Atur periode perjalanan, judul, rasio, kualitas, durasi, dan pilihan tampilan lanjutan.
6. Gunakan tombol Putar/Jeda, klik mockup, atau keyboard Enter/Spasi untuk playback. Saat animasi selesai, aksi Putar atau klik mockup menjalankan ulang dari awal.
7. Pilih `Ekspor` untuk membuat file `.webm` di perangkat Anda.

Panduan Android dan iPhone tersedia dari tautan `Cara mengambil file Timeline` pada header atau panel impor.

## Format Input

MapStory menerima file JSON hasil ekspor Google Maps Timeline yang memuat salah satu struktur berikut:

- `semanticSegments`
- `timelineObjects` berisi `activitySegment` atau `activity`

Setiap segmen memerlukan koordinat awal dan akhir yang valid. Koordinat `latitudeE7`/`longitudeE7` maupun `lat`/`lng` didukung. File contoh dan rute bawaan sengaja tidak disediakan; gunakan data Timeline pribadi Anda sendiri.

## Privasi

- Isi file diproses menggunakan `FileReader` langsung di browser.
- MapStory tidak memiliki backend, akun, database, penyimpanan cloud, atau kode untuk mengunggah isi file perjalanan.
- Basemap dibaca dari arsip PMTiles lokal pada origin yang sama sehingga canvas ekspor tidak tercemar CORS.
- Library, font, sprite, dan ikon masih dimuat dari CDN sehingga jaringan tetap diperlukan saat aplikasi pertama dibuka.

## Teknologi

| Area | Teknologi |
| --- | --- |
| Antarmuka | HTML statis, CSS inline, JavaScript vanilla, Tailwind CSS CDN |
| Peta | MapLibre GL JS, PMTiles, dan Protomaps basemap dengan proyeksi globe |
| Geodesik | Turf.js |
| Ikon | Lucide |
| Ekspor | Canvas `captureStream()` dan `MediaRecorder` |
| Pengujian | Node.js built-in test runner |

Hasil ekspor adalah WebM. Dukungan ekspor bergantung pada browser yang menyediakan WebGL, Canvas, `captureStream()`, dan `MediaRecorder`.

## Menjalankan Lokal

Tidak ada proses build atau `package.json`. Jalankan server statis dari root proyek, lalu buka URL lokal yang ditampilkan server.

Arsip harus berupa basemap vektor Protomaps yang memakai source-layer `earth`, `landcover`, `landuse`, `roads`, `water`, `buildings`, `boundaries`, `pois`, dan `places`. Jangan membuka aplikasi lewat skema `file://`; PMTiles memerlukan HTTP range request. Untuk server PMTiles berbeda origin, server tersebut wajib mengizinkan CORS dan byte-range request, lalu ubah `PMTILES_ARCHIVE_URL` di `app.js` ke URL absolut.

Contoh dengan `http-server` (mendukung HTTP byte ranges yang diwajibkan PMTiles):

```sh
npx --yes http-server . -a 127.0.0.1 -p 4175 -c-1
```

Kemudian buka `http://127.0.0.1:4175`.

Jangan memakai `python3 -m http.server` untuk arsip produksi: versi Python tertentu mengabaikan header `Range` dan akan mengunduh seluruh file PMTiles untuk setiap permintaan.

## Verifikasi

Jalankan pemeriksaan berikut setelah mengubah aplikasi:

```sh
node --check app.js
node --check test/ui-contract.test.js
node --test test/ui-contract.test.js
```

Selain test kontrak, lakukan pemeriksaan browser untuk impor JSON valid/tidak valid, keadaan kosong, pemutaran ulang, perubahan gaya peta, kontrol atribusi, dan ekspor WebM.

## Struktur Proyek

```text
.
├── index.html                  # Markup, tema Atlas Pagi, dan kontrol studio
├── app.js                      # Parsing, MapLibre, playback, dan ekspor
├── tiles/
│   └── indonesia.pmtiles       # Arsip basemap lokal (disediakan saat deploy)
├── test/ui-contract.test.js    # Kontrak DOM dan perilaku source penting
├── spec.md                     # Spesifikasi produk
├── requirements.md             # Requirements dan kriteria penerimaan
├── design.md                   # Sistem visual dan interaksi
└── task.md                     # Task board dan log keputusan
```

## Dokumentasi

- `spec.md` menjelaskan ruang lingkup dan perilaku produk.
- `requirements.md` memuat requirement dan kriteria penerimaan.
- `design.md` memuat sistem visual Atlas Pagi serta aturan UX.
- `task.md` menyimpan backlog, hasil task, dan keputusan produk.
