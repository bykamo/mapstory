# MapStory - Design Specification

**Status:** Baseline aktif  
**Versi:** 1.1  
**Diperbarui:** 2026-08-30  
**Rujukan:** `spec.md`, `requirements.md`, `task.md`

## 1. Arah Desain

MapStory memakai arah visual **Atlas Pagi**: sebuah studio perjalanan yang terasa hangat, tenang, dan editorial. Area kontrol menggunakan permukaan seperti kertas terang; peta tetap menjadi fokus dramatis dalam frame gelap. Desain harus terasa seperti alat kreatif yang jelas langkahnya, bukan dashboard yang padat atau landing page dekoratif.

Prinsip desain:

- **Pratinjau sebagai pusat kerja:** hasil video selalu mudah dilihat, terutama pada desktop.
- **Alur yang terbaca:** impor, pilih perjalanan, format video, lalu tampilan lanjutan.
- **Pengungkapan bertahap:** pengaturan kreatif kompleks berada dalam `Tampilan lanjutan`.
- **Kejujuran produk:** ekspor disebut WebM sesuai format file yang benar.
- **Tenang dan dapat diakses:** warna aksen dipakai dengan sengaja; fokus keyboard dan status harus jelas.

## 2. Arsitektur Informasi

### Header

| Elemen | Tujuan |
| --- | --- |
| Identitas `MapStory` | Menetapkan konteks alat |
| Tagline singkat | Menjelaskan bahwa riwayat perjalanan diubah menjadi video peta |
| `Cara mengambil file Timeline` | Melompat ke panduan impor Google Timeline dan membukanya bila masih tertutup |

Header bersifat sticky agar identitas dan tautan panduan pengambilan file Timeline tetap tersedia tanpa mengambil ruang berlebih. Tautan panduan tidak memakai latar gelap saat hover; umpan baliknya cukup melalui teks/ikon dan fokus keyboard.

### Studio

| Area | Isi | Peran |
| --- | --- | --- |
| Impor | Drop zone, status file, panduan Timeline | Awal alur dan kepastian privasi |
| Pratinjau | Frame peta, HUD, seek, playback, ekspor | Fokus visual dan hasil kerja |
| Pengaturan | Perjalanan, format video, tampilan lanjutan | Kontrol progresif |

Urutan DOM dan layar kecil wajib: **Impor -> Pratinjau -> Pengaturan**. Pada desktop, CSS menempatkan Impor dan Pengaturan di kolom kiri, sedangkan Pratinjau sticky di kolom kanan.

Halaman tidak memakai footer global. Pesan privasi ditempatkan dekat proses impor agar konteksnya tetap relevan tanpa menambah ruang di akhir studio.

### Panel pengaturan

1. **Pilih perjalanan**: periode, tanggal kustom, ringkasan rute, judul video.
2. **Format video**: rasio, kualitas, durasi otomatis/manual. Kontrol durasi menampilkan lintasan terisi, titik skala, dan label `10s`, `30s`, serta `60s` agar rentang pilihan mudah dipindai.
3. **Tampilan lanjutan**: kamera, gaya peta, kendaraan, ukuran, warna rute, dan warna kendaraan.

Pengaturan yang dibutuhkan untuk produksi video ditempatkan sebelum pilihan estetika. Ini mengurangi beban keputusan bagi pengguna baru.

Setelah file Timeline valid selesai diproses, pratinjau langsung mulai memutar animasi rute. Kontrol putar/jeda tetap tersedia untuk mengambil alih animasi tersebut.

## 3. Sistem Visual

### 3.1 Token warna

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--atlas-canvas` | `#f7f0e6` | Latar aplikasi |
| `--atlas-surface` | `#fffaf2` | Panel utama |
| `--atlas-raised` | `#f1e4d1` | Elemen terangkat/kontrol sekunder |
| `--atlas-border` | `#dfcdb8` | Batas dan pemisah |
| `--atlas-ink` | `#302418` | Teks utama |
| `--atlas-muted` | `#7a6756` | Teks penjelas dan metadata |
| `--atlas-accent` | `#ae5b35` | Aksi utama, pilihan aktif, progress |
| `--atlas-accent-strong` | `#8e4025` | Label langkah dan keadaan tegas |
| `--atlas-export` | `#a95c2e` | Tindakan ekspor bila dibutuhkan terpisah |
| `--atlas-danger` | `#b33e3e` | Galat dan pembatalan |

Warna output rute tidak dibatasi oleh tema UI karena merupakan pilihan kreatif pengguna. Warna rute default tetap `#AE5B35` agar sejalan dengan aksen terakota.

### 3.2 Tipografi

| Peran | Font | Karakter |
| --- | --- | --- |
| UI dan teks isi | Plus Jakarta Sans | Ramah, jelas, editorial modern |
| Angka, kode rute, metrik | JetBrains Mono | Padat, presisi, mudah dipindai |

Hirarki minimum:

- Nama produk / heading utama: tebal dan ringkas.
- Heading panel: 16-18px setara.
- Label kontrol: 12px setara, semibold.
- Bantuan dan metadata: 10-12px setara dengan kontras cukup.
- Kode rute dan angka HUD: monospace, bold.

### 3.3 Permukaan, batas, dan bayangan

- Panel menggunakan `--atlas-surface`, batas 1px `--atlas-border`, radius sekitar 14px.
- Bayangan panel lembut dan hangat, hanya untuk memisahkan lapisan dari kanvas.
- Frame pratinjau sengaja lebih gelap agar peta memiliki kontras dan terasa seperti hasil video final.
- Hindari gradien dekoratif, backdrop blur berlebihan, dan bayangan tebal pada seluruh kartu.

### 3.4 Ikonografi

- Gunakan Lucide untuk makna tindakan: impor, peta, putar, ulang, video, kamera, kendaraan.
- Ikon selalu dilengkapi label atau `title` untuk aksi yang hanya berbentuk ikon.
- Model kendaraan menggunakan ikon yang konsisten dengan hasil marker di peta.

## 4. Layout dan Breakpoints

### Desktop: >= 1024px

- Grid memiliki rasio visual sekitar 5 bagian kolom kontrol dan 7 bagian kolom pratinjau.
- `preview` sticky dengan offset sekitar 80px dari atas.
- Impor berada di kiri atas; pengaturan berada di kiri bawah.
- Pratinjau dan kontrol ekspor berada di kanan.
- Pengaturan lanjutan tertutup secara default agar tinggi kolom kiri tetap terkendali.

### Tablet dan mobile: < 1024px

- Studio menjadi satu kolom: Impor, Pratinjau, Pengaturan.
- Gap antara panel dipadatkan agar alur tetap kohesif.
- Pratinjau tidak sticky.
- Frame video memakai lebar maksimum yang aman terhadap viewport.
- Kontrol ber-grid dapat membungkus, namun label tidak boleh terpotong atau overlap.

### Ukuran pemeriksaan wajib

| Lebar | Fokus pemeriksaan |
| --- | --- |
| 360px | Tidak ada overflow horizontal, target sentuh nyaman, urutan alur benar |
| 768px | Grid kontrol membungkus dengan rapi, frame stabil |
| 1280px | Split view aktif, preview sticky, kolom kiri tetap mudah dipindai |

## 5. Komponen dan State

### 5.1 Status file

- Ditempatkan di header panel impor agar pengguna segera memahami keadaan data.
- Memakai `role="status"` dan `aria-live="polite"`.
- Tone netral: file belum tersedia atau status umum.
- Tone sukses: data dapat diubah menjadi segmen rute.
- Tone galat: file tidak dapat dibaca/diproses, dengan pesan tindakan berikutnya.

### 5.2 Drop zone

- Menjelaskan format yang didukung secara singkat.
- Memiliki tombol primer `Pilih file Timeline`.
- Hover dan drag-over hanya mengubah batas/latar secara subtil.
- Menampilkan pesan privasi yang dekat dengan tindakan impor.

### 5.3 Tombol pilihan

Berlaku untuk periode, rasio, kualitas, kamera, gaya peta (4 gaya: Flighty Dark, 3D Satellite, Voyager Atlas, Positron Light), model/ukuran kendaraan, dan warna (lingkaran warna dengan ring & check-mark aktif).

| State | Perlakuan |
| --- | --- |
| Default | Permukaan netral, batas halus, teks terbaca |
| Hover | Penyesuaian latar atau batas ringan |
| Aktif | Aksen terakota / ring aktif, kontras lebih tinggi, `aria-pressed="true"` bila relevan |
| Focus-visible | Outline 2px aksen dengan offset |
| Pressed | Skala sekitar 0.97, singkat |
| Disabled / ekspor | Tidak menerima tindakan konflik |

### 5.4 Frame pratinjau

- Menggunakan frame mockup responsif iPhone 15 Pro (Deep Titanium finish) yang konsisten di mode 9:16 (vertikal) dan 16:9 (horizontal lanskap).
- Status bar dihilangkan agar tampilan visual peta dan rute bersih tanpa elemen pengganggu.
- Dynamic Island diposisikan secara proporsional dan minimalis:
  - Teks status (`BERJALAN`/`DIJEDA`) dihilangkan, hanya menampilkan **indikator dot status berwarna** (kuning/amber saat dijeda/siap, dan hijau saat animasi berjalan) berdampingan dengan lensa kamera/sensor.
  - **9:16 Portrait**: Berada tepat di tengah atas layar, dengan HUD stats di bawahnya.
  - **16:9 Landscape**: Berada di tengah vertikal sisi kiri layar dengan margin tepi yang rapi, dan HUD stats berada di bawah layar.
- Mempertahankan kelas `mockup-916`, `mockup-11`, dan `mockup-169` karena JavaScript mengubahnya.
- Klik frame berarti putar/jeda; tindakan ini tidak boleh menggantikan akses melalui tombol eksplisit.
- Ketika belum ada file valid, overlay menampilkan `Belum ada data untuk ditampilkan` dan arahan singkat untuk mengunggah file Timeline.
- Ketika playback selesai, klik frame atau tombol Putar memulai ulang animasi dari awal.
- HUD berada di dalam frame dengan pill kontras tinggi (`rgba(14, 21, 30, 0.94)`), teks rute putih kontras, badge gelap dengan teks terang, dan angka jarak gold/amber `#fbbf24`.
- Kontrol atribusi MapLibre tetap berada di frame dalam mode ringkas dan tidak boleh dihapus atau disembunyikan.

### 5.5 Playback dan ekspor

- Seek bar tampil paling atas di panel kontrol agar progres mudah dibaca.
- Tombol restart adalah aksi quiet berbasis ikon dengan title.
- Tombol putar/jeda adalah aksi sekunder yang rapi dengan label pendek `Putar` (berubah menjadi `Jeda` saat berjalan).
- Tombol ekspor adalah aksi paling menonjol dengan label pendek `Ekspor`.
- Saat ekspor, kotak status menampilkan title, persentase, garis progres, dan tombol Batal.

### 5.6 Panduan impor

- Dapat dibuka/tutup melalui tombol yang mengelola `aria-expanded`.
- Tautan panduan header membawa fokus visual ke area ini dan membukanya, agar hasil klik langsung sesuai dengan langkah Android/iPhone yang tersedia.
- Menggunakan langkah ringkas yang terpisah untuk Android dan iPhone.
- Tidak memaksa pengguna membaca panduan sebelum memilih file Timeline sendiri.

## 6. Motion

- Transisi interaksi memakai durasi pendek, sekitar 160-300ms, dan easing ease-out.
- Progress ekspor serta playback bergerak linear sesuai representasi waktu.
- Umpan balik putar/jeda boleh muncul singkat di tengah pratinjau.
- Tidak ada animasi perayaan, konfeti, atau gerak dekoratif setelah playback/ekspor selesai.
- Pada `prefers-reduced-motion: reduce`, transisi dan animasi non-esensial dipangkas mendekati instan.

## 7. Aksesibilitas

- Semua input, tombol, summary, dan pratinjau dapat difokuskan keyboard.
- Target interaksi utama setidaknya 42px tinggi/lebar efektif.
- Indikator fokus tidak hanya mengandalkan perubahan warna halus.
- Tombol pemilih memiliki state programatik dengan `aria-pressed`.
- Seek bar memiliki role slider, nilai minimum/maksimum/saat ini, dan dukungan keyboard.
- Area pratinjau memiliki `role="button"`, nama yang menjelaskan putar/jeda, serta dukungan Enter/Spasi.
- Kontras teks bantuan dan status harus diperiksa dalam konteks warna Atlas Pagi, termasuk state galat dan sukses.

## 8. Copywriting

### Prinsip

- Gunakan Bahasa Indonesia yang langsung dan berorientasi tindakan.
- Hindari klaim teknis yang tidak dilakukan aplikasi.
- Sebut format hasil secara benar: **WebM**.
- Jelaskan privasi dengan sederhana: pemrosesan di perangkat, tanpa unggahan file oleh aplikasi.

### Copy inti

| Konteks | Copy |
| --- | --- |
| Nama produk | MapStory |
| Subtitle | Ubah riwayat perjalanan menjadi video peta |
| Impor | Impor data perjalanan |
| Pilihan data | Unggah file Timeline Google Maps Anda |
| Pengaturan lanjutan | Tampilan lanjutan |
| Pratinjau | Putar atau jeda pratinjau |
| Aksi Putar | Putar / Jeda |
| Ekspor | Ekspor |
| Progres ekspor | Menyiapkan video WebM... |
| Privasi | File diproses di perangkat Anda saja |
| Keadaan kosong pratinjau | Belum ada data untuk ditampilkan |

## 9. Kontrak Implementasi Desain

Desain tidak boleh mengorbankan kontrak runtime yang sudah ada. Saat memindahkan atau merapikan markup:

- Pertahankan seluruh ID yang dipakai `app.js`.
- Pertahankan selector kelas yang diiterasi JavaScript seperti `.period-btn`, `.aspect-btn`, `.quality-btn`, `.camera-mode-btn`, `.style-option`, `.vehicle-model-btn`, `.vehicle-size-btn`, dan `.color-btn`.
- Pertahankan landmark studio `data-layout="studio"` dan tiga `data-area`.
- Jika perubahan desain memerlukan penggantian ID/selector, ubah `app.js` dan `test/ui-contract.test.js` bersama-sama, lalu uji alur browser.

## 10. Quality Checklist

- Pratinjau tetap mendominasi desktop tanpa menyulitkan setting di sisi kiri.
- Peta/frame tetap proporsional pada ketiga rasio video.
- Mobile membaca Impor -> Pratinjau -> Pengaturan tanpa lompatan visual.
- Semua state aktif, fokus, error, dan ekspor dapat dibedakan.
- Copy output konsisten menyebut WebM.
- Tidak ada elemen interaktif yang hilang, terduplikasi, atau tidak dapat difokuskan.
