# MapStory - Product Specification

**Status:** Baseline aktif  
**Versi:** 1.2  
**Diperbarui:** 2026-08-31  
**Dokumen terkait:** `requirements.md`, `design.md`, `task.md`

## 1. Ringkasan Produk

MapStory adalah aplikasi web statis yang mengubah file Google Maps Timeline JSON milik pengguna menjadi video peta animasi. Pengguna mengunggah ekspor Timeline sendiri, memilih perjalanan yang ingin ditampilkan, mengatur tampilan video, memutar pratinjau peta 3D, lalu mengekspor hasil sebagai video WebM di perangkatnya.

Seluruh pemrosesan input, animasi, dan ekspor dilakukan di browser. Aplikasi tidak memiliki akun, backend, penyimpanan cloud, atau pengiriman file perjalanan ke server aplikasi. Atribusi penyedia peta tetap tersedia melalui kontrol atribusi MapLibre yang ringkas; tidak ada footer global pada aplikasi.

## 2. Tujuan Produk

- Membuat alur dari file riwayat perjalanan menjadi video peta mudah dipahami: impor, pilih perjalanan, atur video, pratinjau, ekspor.
- Mendukung cerita perjalanan udara dan perjalanan umum melalui visualisasi rute geodesik pada globe 3D.
- Memberikan kontrol kreatif yang cukup tanpa mengganggu alur utama.
- Menjaga privasi pengguna dengan pemrosesan lokal.
- Menjaga atribusi sumber peta tetap terlihat tanpa mengurangi ruang kerja studio.
- Mempertahankan pengalaman yang layak di layar kecil dan desktop.

## 3. Non-Goals

- Tidak menyediakan ekspor MP4; hasil aktual adalah WebM.
- Tidak menyediakan akun, autentikasi, sinkronisasi, atau penyimpanan proyek.
- Tidak menambahkan backend, database, ataupun unggahan riwayat perjalanan.
- Tidak menjamin dukungan semua varian ekspor Google Timeline pihak ketiga.
- Tidak menyediakan data contoh atau animasi bawaan; pengguna harus mengunggah file Timeline sendiri.
- Tidak mengganti aplikasi editor video penuh; fokusnya adalah video rute berbasis peta.

## 4. Pengguna dan Skenario Utama

### Pengguna sasaran

- Pelancong yang ingin membagikan ringkasan perjalanan ke media sosial.
- Pengguna Google Maps Timeline yang ingin memvisualkan data perjalanannya.
- Pembuat konten yang membutuhkan video rute vertikal, persegi, atau lanskap.

### Alur utama

1. Pengguna membuka aplikasi; mockup menampilkan keadaan kosong yang menjelaskan bahwa belum ada data untuk ditampilkan.
2. Pengguna mengunggah file JSON hasil ekspor Google Maps Timeline.
3. Aplikasi mem-parsing data menjadi segmen rute yang dapat divisualkan dan langsung memulai animasi pratinjau.
4. Pengguna memilih seluruh riwayat atau rentang tanggal khusus.
5. Pengguna mengatur judul, rasio, kualitas, durasi, serta opsi tampilan lanjutan bila diperlukan.
6. Pengguna memutar (Putar/Jeda), memulai ulang, atau mencari posisi pada pratinjau dalam bingkai prototype iPhone 15 Pro. Saat pratinjau selesai, klik pada mockup atau aksi Putar memulai ulang dari awal.
7. Pengguna mengekspor video WebM lewat tombol Ekspor dan dapat membatalkan proses sebelum selesai.

## 5. Ruang Lingkup Fungsional

### 5.1 Impor data

- Menerima file `.json` hasil ekspor Google Maps Timeline melalui pemilih file maupun drag-and-drop.
- Menampilkan status file secara inline, dengan status sukses, netral, atau galat.
- Menolak input yang tidak menghasilkan rute valid dengan pesan berbahasa Indonesia.
- Menampilkan `Belum ada data untuk ditampilkan` beserta arahan unggah saat belum ada data valid pada mockup pratinjau.
- Menyediakan tautan header `Cara mengambil file Timeline` yang membawa pengguna ke panduan dan membuka panduan yang sebelumnya tertutup.
- Memulai animasi pratinjau setelah file valid menghasilkan rute.
- Menggunakan `FileReader` lokal; konten file tidak dikirimkan oleh kode aplikasi.

### 5.2 Format input yang didukung

| Sumber | Bentuk yang dibaca | Data minimum |
| --- | --- | --- |
| Google Maps Timeline JSON | `semanticSegments` atau `timelineObjects` dengan `activitySegment` / `activity`, `startLocation`, dan `endLocation` | Koordinat awal dan akhir valid |

- Segmen Google Timeline diberi tipe perjalanan dari `activityType` bila tersedia, atau `travel` sebagai fallback.

### 5.3 Pemilihan perjalanan

- Menyediakan mode periode `all` (Semua riwayat) dan `custom` (Pilih tanggal).
- Rentang kustom dapat memakai tanggal awal, tanggal akhir, atau keduanya.
- Jika filter menghasilkan nol segmen, aplikasi mempertahankan seluruh data yang dimuat agar pratinjau tidak kosong.
- Ringkasan rute menampilkan jumlah penerbangan/segmen dan estimasi jarak total.
- Judul video memengaruhi nama file hasil ekspor setelah dinormalisasi menjadi nama file aman.

### 5.4 Visualisasi rute

- Menampilkan globe MapLibre 3D dalam mode non-interaktif untuk menjaga fokus sebagai pratinjau video.
- Membuat lengkungan great-circle dengan Turf untuk setiap segmen.
- Menampilkan jejak rute selesai, jejak rute aktif, titik kota/bandara, serta marker kendaraan.
- Mendukung transisi antarsegmen dan interpolasi kamera/marker selama playback, termasuk jembatan rute saat koordinat akhir dan awal segmen berikutnya berbeda.
- Memulihkan sumber dan layer rute saat gaya peta berganti agar jejak rute tidak hilang pada gaya mana pun.
- Menampilkan HUD berisi asal, tujuan, nomor penerbangan/jenis perjalanan, kota, tanggal, jarak, dan nomor leg saat animasi berjalan.
- Membaca seluruh gaya dari satu basemap vektor self-hosted `tiles/indonesia.pmtiles` dan menampilkan atribusi Protomaps/OpenStreetMap melalui kontrol bawaan MapLibre.

### 5.5 Pengaturan video

| Pengaturan | Nilai awal | Pilihan / perilaku |
| --- | --- | --- |
| Rasio | `9:16` | `9:16`, `1:1`, `16:9` |
| Kualitas | `1080p` | `1080p`, `720p` |
| Durasi | otomatis, 18 dtk awal | 10-60 dtk manual atau dihitung dari jarak dan jumlah segmen |
| Judul | `MapStory Saya` | teks bebas; dipakai dalam nama file |

Resolusi hasil:

| Rasio | 1080p | 720p |
| --- | --- | --- |
| 9:16 | 1080 x 1920 | 720 x 1280 |
| 1:1 | 1080 x 1080 | 720 x 720 |
| 16:9 | 1920 x 1080 | 1280 x 720 |

### 5.6 Tampilan lanjutan

- Mode kamera: utara stabil, ikuti rute, dan gambaran umum.
- Gaya peta: Flighty Dark, 3D Satellite, Voyager Atlas, dan Positron Light.
- Gaya peta awal: Voyager Atlas.
- Model marker: pesawat komersial, jet bisnis, panah radar, mobil, kereta, dan kapal.
- Ukuran marker: 1.0x, 1.3x, 1.6x, dan 2.2x.
- Warna rute: palet preset dan pemilih warna kustom.

### 5.7 Playback dan ekspor

- Pratinjau dapat dikendalikan melalui tombol, klik pada area peta, atau keyboard Enter/Spasi.
- Seek bar mendukung klik, panah kiri/kanan/atas/bawah, Home, dan End.
- Tombol mulai ulang kembali ke progres 0.
- Setelah pratinjau mencapai akhir, aksi Putar atau klik pada mockup mereset progres ke 0 lalu memulai ulang animasi.
- Ekspor menggunakan `canvas.captureStream(30)` dan `MediaRecorder`.
- Media type yang dipilih adalah `video/webm;codecs=vp9` jika didukung, dengan fallback `video/webm`.
- Nama file mengikuti pola `<judul>_<rasio>_<kualitas>.webm`.
- Selama ekspor, aplikasi menghentikan playback reguler, menampilkan progres, dan menerima pembatalan.

## 6. State dan Aturan Perilaku

### State utama

| State | Tanggung jawab |
| --- | --- |
| Data | `allLoadedSegments`, `activeFlightSegments`, `allInterpolatedPoints` |
| Filter | `periodFilterMode`, `startDateFilter`, `endDateFilter` |
| Video | `aspectRatio`, `videoQuality`, `totalAnimationDuration`, `isAutoDuration`, `journeyTitle` |
| Tampilan | `currentStyle`, `trailColor`, `vehicleModel`, `vehicleScale`, `cameraMode` |
| Playback | `isPlaying`, `currentProgress`, `animationReqId` |
| Ekspor | `isExporting`, `exportCancelled` |

### Aturan penting

- Satu aksi pemilihan periode hanya boleh menjalankan `applyPeriodFilter()` sekali.
- Perubahan rasio harus memanggil `map.resize()` di `requestAnimationFrame()` setelah frame berubah.
- Perubahan gaya peta harus menunggu peta idle sebelum memulihkan layer, sumber data, warna, dan marker; perubahan yang datang ketika pemulihan berlangsung harus menerapkan pilihan terakhir setelah idle.
- Aksi playback diabaikan ketika ekspor aktif.
- Pembaruan GeoJSON rute dibatasi saat leg atau titik utama berubah untuk mengurangi beban Web Worker MapLibre.

## 7. Kontrak Antarmuka Runtime

`index.html` dan `app.js` memiliki kontrak langsung melalui ID DOM dan selector kelas. Perubahan markup harus mempertahankan ID yang dipakai runtime, kecuali `app.js` serta test kontrak diperbarui dalam perubahan yang sama.

Landmark studio wajib dipertahankan:

- `data-layout="studio"`
- `data-area="import"`
- `data-area="preview"`
- `data-area="settings"`

Kontrol utama yang menjadi kontrak: impor file, periode, tanggal, judul, rasio, kualitas, durasi, kamera, gaya peta, model/ukuran kendaraan, warna, pratinjau, seek, playback, ekspor, dan status ekspor. Daftar lengkap yang diverifikasi otomatis berada di `test/ui-contract.test.js`.

## 8. Aksesibilitas dan Responsivitas

- Bahasa dokumen adalah Indonesia (`lang="id"`).
- Target sentuh minimum untuk kontrol utama adalah 42px.
- Fokus keyboard terlihat melalui `:focus-visible`.
- Status file memakai `role="status"` dan `aria-live="polite"`.
- Tombol pilihan memakai `aria-pressed` yang disinkronkan runtime.
- Panduan memakai `aria-expanded` dan `aria-controls`.
- Tautan panduan di header tetap berupa anchor menuju `#how-to-export`, membuka panduan saat diklik, dan tidak memakai latar gelap pada hover.
- Seek bar memakai `role="slider"` beserta atribut nilai ARIA.
- Pratinjau memiliki `role="button"`, label aksesibel, serta dukungan keyboard.
- `prefers-reduced-motion` meminimalkan durasi animasi dan transisi non-esensial.
- Pada layar di bawah 1024px, urutan kerja adalah Impor -> Pratinjau -> Pengaturan. Pada desktop, pratinjau sticky di kolom kanan.

## 9. Batasan Teknis dan Integrasi

- Stack saat ini: HTML statis, CSS inline, JavaScript vanilla, Tailwind CDN, MapLibre GL JS, Turf.js, Lucide, dan Node built-in test runner.
- Library, font, sprite, dan ikon eksternal dimuat dari CDN; tile peta tidak memakai peladen publik dan dibaca dari `tiles/indonesia.pmtiles` pada origin aplikasi.
- Arsip harus berupa basemap vektor Protomaps. Server statis wajib mendukung byte-range request; URL lintas origin juga wajib mengirim header CORS yang sesuai.
- Protokol PMTiles didaftarkan sebelum map dibuat, dan kontrol atribusi MapLibre tetap aktif dalam mode ringkas.
- WebGL memakai drawing buffer yang dipertahankan agar frame dapat disalin ke canvas ekspor tanpa ketergantungan pada resource gambar lintas origin.
- Kompatibilitas ekspor bergantung pada implementasi browser untuk Canvas, WebGL, `captureStream`, dan `MediaRecorder`.
- Aplikasi tidak memiliki `package.json`, proses build, atau metadata Git pada keadaan baseline ini.

## 10. Kriteria Penerimaan Baseline

- Pengguna dapat mengunggah JSON Timeline Google Maps yang valid.
- Pratinjau dan ringkasan rute berubah setelah data/filter diubah.
- Semua rasio, kualitas, durasi, kamera, gaya peta, marker, ukuran, dan warna dapat dipilih tanpa kehilangan kontrol runtime.
- Playback, seek, restart, dan pembatalan ekspor berfungsi.
- Keadaan kosong pratinjau menjelaskan bahwa belum ada data dan panduan header membuka langkah impor.
- Atribusi peta tetap tersedia secara ringkas di dalam pratinjau; halaman tidak memiliki footer global.
- Teks UI menyebut WebM, bukan MP4, sebagai format keluaran.
- Tidak ada file perjalanan yang diunggah oleh aplikasi.
- Pemeriksaan `node --check app.js`, `node --check test/ui-contract.test.js`, dan `node --test test/ui-contract.test.js` lulus.
