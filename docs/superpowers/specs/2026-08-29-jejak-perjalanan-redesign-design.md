# Jejak Perjalanan — Spesifikasi Redesign

**Status:** Disetujui untuk perencanaan pada 2026-08-29

## Tujuan

Mendesain ulang Timeline Visualizer PRO menjadi **Jejak Perjalanan**, editor berbahasa Indonesia yang nyaman dipakai untuk mengubah Google Maps Timeline JSON atau Flighty CSV menjadi video rute. Redesign harus mengurangi kepadatan antarmuka tanpa mengubah kemampuan inti: impor, pemfilteran rute, pengaturan video, peta, kendaraan, playback, dan ekspor lokal.

## Batasan

- Tetap berupa aplikasi HTML/CSS/JavaScript statis dengan MapLibre, Turf, Lucide, dan Tailwind CDN yang sudah digunakan.
- Jangan menambahkan dependensi atau layanan backend.
- Semua pengolahan file dan ekspor tetap berjalan di browser pengguna.
- Pertahankan semua ID DOM yang dibaca `app.js`, serta atribut/kontrak yang diuji `test/ui-contract.test.js`.
- Format hasil nyata adalah WebM. Antarmuka tidak boleh menyebut MP4 jika berkas yang diunduh berekstensi `.webm`.
- Tidak mengubah format input yang didukung atau logika rute/geodesik kecuali perbaikan kecil yang diperlukan untuk keandalan UI.

## Arah Produk dan Visual

Produk memakai tema **Atlas Pagi**: latar krem hangat, permukaan kertas terang, teks cokelat gelap, batas halus, dan aksen terakota untuk tindakan utama. Warna keberhasilan dan galat tetap jelas serta memiliki kontras yang memadai. Tidak ada gradien dekoratif, kartu berlebihan, bayangan tebal, atau animasi yang tidak membantu tugas.

Peta memakai **Voyager Atlas** sebagai preset awal agar mendukung tema. Pemilihan gaya peta lain tetap tersedia pada pengaturan tampilan. Fokus visual utama tetap peta/pratinjau; panel pengaturan adalah pendukung, bukan pusat layar.

## Struktur Antarmuka

### Header

Header sticky berisi ikon globe, nama **Jejak Perjalanan**, penjelasan singkat “Buat video peta dari riwayat perjalanan”, tautan bantuan, dan tombol **Muat contoh**. Tombol contoh memuat CSV contoh yang ada; tidak membuat alur baru.

### Studio Fokus

Pada desktop, area kerja memiliki dua kolom:

1. Kolom kiri berisi impor dan pengaturan yang dikelompokkan menurut tujuan.
2. Kolom kanan berisi pratinjau sticky, pemutar, dan tindakan ekspor.

Urutan fokus/DOM untuk layar kecil tetap `Impor → Pratinjau → Pengaturan`. Pada lebar desktop, CSS menempatkan pratinjau di kolom kanan tanpa mengubah urutan tersebut. Ini mempertahankan keyboard traversal dan kontrak runtime yang sudah ada.

### Impor

Panel **1. Impor data perjalanan** berisi drop zone, tombol **Pilih file**, tombol **Gunakan contoh**, badge status hidup, serta bantuan Android/iPhone yang dapat dibuka-tutup. Copy menjelaskan bahwa JSON Google Timeline dan CSV Flighty didukung dan file tidak meninggalkan perangkat.

### Pengaturan

Panel **2. Pilih perjalanan** mencakup periode, rentang tanggal kustom, ringkasan rute, dan judul video. Panel **3. Format video** berisi rasio, kualitas, dan durasi. Pengaturan kamera, gaya peta, kendaraan, ukuran kendaraan, warna rute, label kota, dan transisi dipindahkan ke `<details>` **Tampilan lanjutan**. Semua tombol pemilih mempertahankan `aria-pressed`; pemilih warna dan kontrol kustom tetap sinkron.

### Pratinjau dan Ekspor

Kartu pratinjau berisi peta, overlay status, indikator rute, seek bar yang dapat diakses keyboard, dan kontrol **Mulai ulang**, **Putar/Jeda**, serta **Ekspor video**. Status ekspor menampilkan persentase dan tombol batal. Copy ekspor menyebut WebM dan tetap menjelaskan bahwa pemrosesan lokal.

## Perilaku dan Data Flow

1. Pengguna memuat file atau contoh. `parseTimelineInput()` mengubah input menjadi segmen; `applyPeriodFilter()` menghasilkan rute aktif, ringkasan, titik interpolasi, dan pratinjau peta.
2. Perubahan periode/rentang tanggal memanggil pemfilteran sekali per aksi. Perubahan judul, rasio, kualitas, durasi, kamera, gaya peta, kendaraan, ukuran, dan warna memperbarui state yang sudah ada lalu merender bagian pratinjau yang perlu saja.
3. Perubahan rasio menjadwalkan `map.resize()` dengan `requestAnimationFrame()` setelah ukuran frame berubah.
4. Perubahan gaya peta memanggil `map.setStyle()` lalu memulihkan layer, sumber, warna, dan marker ketika peta idle.
5. Klik/Enter/Spasi pada pratinjau dan tombol kontrol memakai `togglePlayPause()`. Seek bar mendukung klik, panah, Home, dan End.
6. Ekspor tetap memakai MediaRecorder dan mengunduh berkas WebM lokal. Pembatalan menghentikan proses ekspor melalui state pembatalan yang ada.

## Galat dan Keandalan

- File kosong/tidak berisi segmen yang dapat digunakan menampilkan status galat Bahasa Indonesia.
- Kegagalan membaca atau parsing file menampilkan pesan yang dapat ditindaklanjuti tanpa mencetak isi file.
- Tombol dan pratinjau mengabaikan aksi bersaing ketika ekspor sedang berlangsung.
- Pastikan satu aksi periode hanya memanggil `applyPeriodFilter()` sekali agar render tidak berulang.
- Tidak mengklaim ekspor MP4 atau pemrosesan server karena keduanya tidak dilakukan oleh aplikasi.

## Aksesibilitas dan Responsif

- Setiap kontrol interaktif mempertahankan target sentuh minimal 42px dan `:focus-visible` yang jelas.
- Header, tombol, input, `<summary>`, pratinjau, dan seek bar dapat dicapai keyboard.
- `aria-live` pada status file, `aria-expanded` untuk bantuan, `aria-controls`, `aria-pressed`, serta role/atribut seek bar dipertahankan dan disinkronkan.
- `prefers-reduced-motion` mengurangi transisi/animasi.
- Tampilan diuji pada 360px, 768px, dan 1280px; desktop menampilkan Studio Fokus, layar kecil memakai urutan alur kerja.

## Verifikasi

### Otomatis

- `node --check app.js`
- `node --check test/ui-contract.test.js`
- `node --test test/ui-contract.test.js`
- Tes kontrak diperbarui untuk tema/label/struktur baru serta tetap memastikan ID runtime, landmark studio, aksesibilitas, urutan mobile, dan pemulihan ukuran peta.

### Browser

- Muat contoh dan file valid; verifikasi status sukses serta rute/peta terbarui.
- Uji file tanpa rute dan file tidak valid; verifikasi pesan galat.
- Uji semua mode periode dan rentang tanggal kustom.
- Uji rasio, kualitas, durasi otomatis/manual, kamera, lima gaya peta, kendaraan, ukuran, dan warna rute.
- Uji putar/jeda lewat tombol, klik pratinjau, Enter/Spasi; uji seek lewat klik, panah, Home, dan End.
- Mulai lalu batalkan ekspor; verifikasi progres/status dan bahwa label format menyebut WebM.
- Uji kembali tata letak/fokus pada 360px, 768px, dan 1280px.

## Non-Goals

- Tidak menambahkan akun, penyimpanan cloud, backend, format video MP4, atau alur onboarding baru.
- Tidak mengganti algoritme parsing, geodesik, atau renderer ekspor selain kebutuhan UI/keandalan yang disebutkan.
- Tidak menyalin aset atau gaya proprietari pihak ketiga.
