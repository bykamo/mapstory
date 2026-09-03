# MapStory - Requirements

**Status:** Baseline aktif  
**Versi:** 1.2  
**Diperbarui:** 2026-08-31  
**Rujukan produk:** `spec.md`  
**Rujukan pengalaman:** `design.md`  
**Pelaksanaan:** `task.md`

## 1. Konvensi Prioritas

- **P0**: wajib tersedia agar alur inti dapat digunakan.
- **P1**: penting untuk kualitas pengalaman dan konsistensi produk.
- **P2**: peningkatan yang dapat direncanakan setelah baseline stabil.

Kriteria penerimaan ditulis agar dapat diuji melalui pemeriksaan otomatis, browser, atau keduanya.

## 2. Requirements Fungsional

### FR-01 - Mengunggah data Timeline pribadi

**Prioritas:** P0

Aplikasi harus mengharuskan pengguna mengunggah file JSON hasil ekspor Google Maps Timeline miliknya sendiri sebelum animasi perjalanan dapat dibuat.

**Kriteria penerimaan:**

- Tidak ada data contoh, tombol contoh, atau animasi rute bawaan dalam aplikasi.
- Saat belum ada file, status menampilkan bahwa aplikasi menunggu file Timeline dan mockup pratinjau menampilkan `Belum ada data untuk ditampilkan` beserta arahan unggah file.
- Setelah file valid diunggah, filter, ringkasan rute, dan pratinjau diperbarui dari data pengguna tersebut.

### FR-02 - Mengimpor file perjalanan lokal

**Prioritas:** P0

Aplikasi harus menerima file `.json` hasil ekspor Google Maps Timeline melalui pemilih file dan drag-and-drop.

**Kriteria penerimaan:**

- Input file membatasi jenis file ke JSON.
- Pemilih file dapat dibuka dari tombol `Pilih file` maupun klik area drop.
- Drag-over memberikan umpan balik visual dan drop memproses file pertama.
- Pembacaan file memakai `FileReader.readAsText()` pada browser.
- Nama file dan jumlah segmen ditampilkan setelah file berhasil diproses.

### FR-03 - Mem-parsing Google Maps Timeline JSON

**Prioritas:** P0

Aplikasi harus dapat membaca bentuk JSON Google Maps Timeline yang tersedia pada `semanticSegments` atau `timelineObjects`.

**Kriteria penerimaan:**

- `activitySegment` atau `activity` dengan lokasi awal dan akhir valid menjadi satu segmen.
- Koordinat `latitudeE7`/`longitudeE7` dan `lat`/`lng` keduanya didukung.
- Tanggal berasal dari `startTime` jika tersedia.
- Input JSON tanpa segmen yang dapat digunakan menghasilkan status galat, bukan exception yang tidak tertangani.

### FR-04 - Menangani galat impor

**Prioritas:** P0

Aplikasi harus memberikan umpan balik inline berbahasa Indonesia saat file gagal dibaca atau tidak menghasilkan rute.

**Kriteria penerimaan:**

- File tanpa rute valid menampilkan `File Timeline tidak berisi perjalanan yang bisa digunakan.`
- File non-JSON menampilkan `Pilih file Timeline Google Maps berformat JSON.`
- Kegagalan parsing menampilkan `File Timeline tidak dapat diproses. Periksa format JSON-nya.`
- Kegagalan `FileReader` menampilkan `File gagal dibaca. Coba pilih file lain.`
- Pesan ditampilkan melalui `#file-status-badge` dengan `data-tone="error"`.
- Isi mentah file tidak ditampilkan dalam pesan galat.

### FR-05 - Memfilter perjalanan

**Prioritas:** P0

Aplikasi harus mengizinkan pengguna menampilkan seluruh riwayat atau rentang tanggal kustom.

**Kriteria penerimaan:**

- Tombol periode (`Semua riwayat` dan `Pilih tanggal`) mengubah state aktif dan `aria-pressed`.
- Mode kustom menampilkan input tanggal awal/akhir.
- Perubahan mode periode hanya memanggil `applyPeriodFilter()` satu kali per aksi.
- Ringkasan periode dan ringkasan rute diperbarui.
- Jika hasil filter kosong, aplikasi memakai seluruh data yang dimuat sebagai fallback.

### FR-06 - Menghasilkan rute geodesik

**Prioritas:** P0

Aplikasi harus membangun titik animasi dari segmen aktif menggunakan lengkungan great-circle.

**Kriteria penerimaan:**

- Setiap segmen menghasilkan koordinat lintasan dengan Turf `greatCircle`.
- Total jarak dihitung dalam kilometer.
- Titik kota/bandara dideduplicasi sebelum dikirim ke source peta.
- Bila transisi halus aktif, perpindahan antarsegmen menggunakan titik transit.
- Titik hasil interpolasi menyimpan konteks leg, jarak, arah, tanggal, dan label rute untuk HUD serta playback.

### FR-07 - Menampilkan pratinjau peta

**Prioritas:** P0

Aplikasi harus merender peta globe 3D beserta rute, marker, dan HUD perjalanan.

**Kriteria penerimaan:**

- Peta dibuat dengan MapLibre dan proyeksi globe.
- Protokol PMTiles didaftarkan sebelum map dibuat dan semua gaya membaca `tiles/indonesia.pmtiles` pada origin aplikasi.
- Interaksi navigasi peta dinonaktifkan untuk menjaga fungsi pratinjau.
- Rute selesai, rute aktif, titik kota, dan marker kendaraan dipulihkan setelah perubahan gaya peta.
- Transisi antarsegmen dengan koordinat berbeda mempertahankan garis rute aktif dan rute selesai pada seluruh gaya peta.
- HUD memperbarui asal, tujuan, label perjalanan, kota, tanggal, jarak, serta nomor leg.
- Default gaya peta adalah Voyager Atlas.
- Atribusi Protomaps/OpenStreetMap tersedia melalui kontrol MapLibre ringkas dan tidak disembunyikan.

### FR-08 - Mengatur format video

**Prioritas:** P0

Aplikasi harus memungkinkan pengguna memilih rasio, kualitas, judul, dan durasi video.

**Kriteria penerimaan:**

- Rasio `9:16`, `1:1`, dan `16:9` mengubah kelas frame pratinjau yang benar.
- Setelah perubahan rasio, `map.resize()` dijadwalkan dengan `requestAnimationFrame()`.
- Kualitas `1080p` dan `720p` diterapkan ke dimensi ekspor.
- Input judul memperbarui state judul yang digunakan dalam nama file.
- Slider durasi menetapkan mode manual; tombol otomatis menghitung ulang durasi berdasarkan jarak dan jumlah segmen.

### FR-09 - Mengatur tampilan lanjutan

**Prioritas:** P1

Aplikasi harus mendukung pengaturan kamera, gaya peta, model/ukuran kendaraan, dan warna rute.

**Kriteria penerimaan:**

- Mode kamera stabil, ikuti rute, dan gambaran umum dapat dipilih.
- Empat gaya peta tersedia (Flighty Dark, 3D Satellite, Voyager Atlas, dan Positron Light) dan perubahan cepat terserialisasi agar pilihan terakhir yang diterapkan.
- Model dan ukuran kendaraan memperbarui marker tanpa membuat marker ganda.
- Warna preset maupun kustom memperbarui layer rute dan titik kota.
- Kontrol pilihan mempertahankan state visual dan `aria-pressed` yang konsisten.

### FR-10 - Mengontrol playback

**Prioritas:** P0

Aplikasi harus menyediakan putar, jeda, mulai ulang, dan pencarian posisi pratinjau.

**Kriteria penerimaan:**

- Tombol putar/jeda mengubah teks, ikon, dan status pratinjau.
- Klik area pratinjau menyalurkan aksi ke fungsi toggle yang sama.
- Enter dan Spasi pada pratinjau menyalurkan aksi ke fungsi toggle yang sama.
- Seek bar menerima klik, Arrow, Home, dan End serta memperbarui `aria-valuenow`.
- Mulai ulang mereset progres ke 0 dan merender frame pertama.
- Setelah pratinjau selesai, aksi Putar atau klik mockup mereset progres ke 0 dan memulai playback lagi.

### FR-11 - Mengekspor WebM lokal

**Prioritas:** P0

Aplikasi harus mengekspor rekaman pratinjau sebagai file WebM lokal.

**Kriteria penerimaan:**

- Tombol dan copy UI menyebut `Ekspor video WebM`.
- Proses memakai `canvas.captureStream(30)` dan `MediaRecorder`.
- Canvas MapLibre dapat disalin ke canvas ekspor tanpa `SecurityError`/tainted canvas karena basemap dimuat dari origin yang sama dan drawing buffer dipertahankan.
- Browser mencoba VP9 WebM lalu fallback ke WebM generik jika perlu.
- Progres 0-100% ditampilkan selama proses ekspor.
- Tombol Batal menghentikan proses dengan aman dan menyembunyikan status ekspor.
- File unduhan berakhiran `.webm`, bukan `.mp4`.

## 3. Requirements Nonfungsional

### NFR-01 - Privasi lokal

**Prioritas:** P0

- File perjalanan diproses di browser.
- Kode aplikasi tidak mengirim isi file ke endpoint backend.
- UI dekat area impor menjelaskan bahwa file diproses di perangkat pengguna; informasi ini tidak memerlukan footer global.

### NFR-02 - Aksesibilitas

**Prioritas:** P0

- Kontrol penting memiliki ukuran interaksi minimum 42px.
- Fokus keyboard terlihat jelas.
- `#file-status-badge` memakai `role="status"` dan `aria-live="polite"`.
- Tombol grup menggunakan `aria-pressed`.
- Panduan impor memiliki `aria-controls` dan `aria-expanded`.
- Tautan header ke panduan memiliki target anchor `#how-to-export`, membuka konten panduan saat diklik, dan tidak menambahkan latar gelap pada hover.
- Pratinjau dapat dicapai keyboard dan diberi nama aksesibel.
- Reduced motion dipatuhi dengan media query `prefers-reduced-motion`.

### NFR-03 - Responsivitas

**Prioritas:** P0

- Lebar di bawah 1024px menggunakan satu kolom dengan urutan Impor -> Pratinjau -> Pengaturan.
- Lebar 1024px atau lebih menggunakan studio split view dengan pratinjau sticky.
- Rasio frame tidak menyebabkan overflow horizontal pada 360px, 768px, dan 1280px.

### NFR-04 - Keandalan runtime

**Prioritas:** P0

- Handler perubahan gaya peta dan warna tidak memanggil API peta ketika instance map belum tersedia.
- Perubahan gaya peta memulihkan source, layer, marker, serta data rute setelah peta idle.
- Playback tidak dapat dimulai ketika tidak ada titik rute.
- Playback dan interaksi pratinjau diabaikan ketika ekspor aktif.

### NFR-05 - Performa

**Prioritas:** P1

- Pembaruan jejak selesai tidak dilakukan tiap frame jika leg tidak berubah.
- Pembaruan jejak aktif tidak dilakukan jika indeks titik utama tidak berubah.
- Marker kendaraan menggunakan marker DOM agar pembaruan posisi tidak menambah source GeoJSON pada setiap frame.
- Durasi otomatis berada dalam rentang 12-60 detik.

### NFR-06 - Kompatibilitas browser

**Prioritas:** P1

- Fitur pratinjau memerlukan browser modern dengan WebGL dan JavaScript aktif.
- Ekspor memerlukan dukungan Canvas, `captureStream`, dan `MediaRecorder`.
- Bila codec VP9 tidak didukung, aplikasi mencoba WebM generik.
- Server PMTiles harus mendukung HTTP byte-range request; konfigurasi lintas origin harus mengizinkan CORS.
- Dukungan lintas browser aktual harus diverifikasi, terutama Safari karena kemampuan MediaRecorder berbeda antarversi.

### NFR-07 - Maintainability

**Prioritas:** P0

- Struktur HTML harus mempertahankan runtime ID yang dikontrak di `test/ui-contract.test.js`.
- Perubahan `index.html` yang memindahkan kontrol wajib menguji kontrak DOM dan alur browser.
- Perubahan `app.js` harus lulus `node --check app.js`.
- Tambahan fitur harus memperbarui `spec.md`, `requirements.md`, `design.md`, dan `task.md` bila memengaruhi produk, perilaku, atau rencana kerja.

## 4. Requirements Desain dan Copy

- Bahasa UI: Indonesia.
- Tema: Atlas Pagi - kanvas krem hangat, permukaan terang, teks cokelat gelap, dan aksen terakota.
- Pratinjau adalah pusat perhatian desktop; pengaturan lanjutan tidak boleh mengalahkan alur impor dan ekspor.
- Atribusi peta tetap ringkas di dalam frame peta. Footer halaman tidak menjadi bagian dari pengalaman studio.
- Copy ekspor wajib konsisten menyebut WebM.
- Animasi hanya digunakan untuk umpan balik, progres, dan status playback; tidak ada konfeti atau efek dekoratif pasca-ekspor.

## 5. Traceability

| Area | Requirement utama | Verifikasi awal |
| --- | --- | --- |
| Impor dan parsing | FR-01 sampai FR-04 | Browser dengan JSON Timeline valid/tidak valid dan file non-JSON |
| Filter dan rute | FR-05 sampai FR-06 | Test kontrak + browser dengan mode periode dan tanggal |
| Pratinjau dan pengaturan | FR-07 sampai FR-09 | Browser pada semua kontrol tampilan |
| Playback dan ekspor | FR-10 sampai FR-11 | Browser dengan play/pause/seek/export/cancel |
| Kualitas sistem | NFR-01 sampai NFR-07 | Node checks, UI contract test, inspeksi browser responsif dan keyboard |
