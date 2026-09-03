# Studio Split-View Redesign

## Status

Disetujui untuk spesifikasi dan implementation planning pada 26 Agustus 2026.

## Tujuan

Mendesain ulang Timeline Visualizer PRO agar alur utama mudah dipahami pada desktop dan HP:

1. pengguna mengimpor Timeline atau CSV;
2. pengguna mengatur tampilan video;
3. pengguna melihat preview dan playback;
4. pengguna mengekspor video.

Redesign harus terasa seperti editor yang fokus, bukan landing page dengan kumpulan kartu dekoratif. Fungsi parsing, filter, playback, dan render tetap dipertahankan.

## Masalah saat ini

- Panel konfigurasi panjang mencampur import, filter, format, kamera, map, kendaraan, warna, dan judul dalam satu alur vertikal.
- Preview sticky di kanan belum cukup dominan sebagai pusat kerja.
- Aksi penting tersebar dan label berukuran terlalu kecil.
- Gradient, glass effect, radius besar, dan banyak warna aksen membuat hierarki visual lemah.
- Layout mobile berubah menjadi halaman panjang dengan banyak grid kecil.

## Keputusan desain

### Layout desktop

Gunakan split-view dalam container utama:

- kolom kiri berisi kontrol dengan lebar kira-kira 4–5 kolom;
- kolom kanan berisi preview stage, playback, dan export dengan lebar kira-kira 7–8 kolom;
- preview stage tetap sticky pada viewport desktop;
- header dipadatkan menjadi app bar dengan brand, status file, sample, dan bantuan;
- hilangkan hero marketing yang mengambil ruang sebelum kontrol utama.

Urutan kontrol kiri:

1. Import timeline;
2. Journey (filter tanggal dan judul);
3. Video format (aspect ratio, kualitas, durasi);
4. Appearance (kamera, map theme, kendaraan, ukuran, warna).

### Layout mobile

Pada viewport kecil, gunakan urutan kerja yang eksplisit:

1. Import timeline;
2. Preview;
3. Playback dan export;
4. Pengaturan dalam accordion.

Setiap kontrol interaktif memiliki target sentuh minimal 42–44px. Preview tidak boleh terjepit oleh grid kontrol; rasio video tetap menjadi sumber ukuran frame. Export tetap terlihat setelah playback tanpa mengharuskan pengguna kembali ke bagian atas halaman.

### Pengelompokan komponen

ID DOM yang digunakan oleh `app.js` dipertahankan agar state dan event handler yang ada tetap bekerja. Markup boleh dipindahkan dan dibungkus ulang dengan section/accordion baru.

- `Import`: `drop-zone`, `file-input`, `btn-browse-files`, `btn-quick-sample`, `file-status-badge`, `how-to-export`.
- `Journey`: `btn-period-*`, `custom-date-inputs`, `input-start-date`, `input-end-date`, `journey-title-input`, `route-summary-pill`.
- `Video format`: `aspect-btn`, `quality-btn`, `duration-slider`, `duration-val`, `btn-duration-auto`.
- `Appearance`: `camera-mode-btn`, `style-option`, `vehicle-model-btn`, `vehicle-size-btn`, `color-btn`, `custom-color-picker`.
- `Preview`: `phone-frame-box`, `map-viewport`, `empty-state-overlay`, `hud-overlay`, `tap-feedback-overlay`.
- `Playback/export`: `timeline-seek-bar`, `timeline-progress-fill`, `btn-restart`, `btn-play-pause`, `btn-export-mp4`, `export-status-box`, `btn-cancel-export`.

### Sistem visual

Gunakan token CSS terpusat:

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--bg` | `#0b0f14` | background aplikasi |
| `--surface` | `#121923` | kartu dan panel utama |
| `--surface-raised` | `#182230` | kontrol aktif/raised |
| `--border` | `#263342` | garis pemisah |
| `--text` | `#f4f7fb` | teks utama |
| `--muted` | `#9aa7b6` | bantuan dan metadata |
| `--accent` | `#7c83ff` | state aktif dan focus |
| `--export` | `#f2b84b` | aksi export dan progress render |
| `--danger` | `#ef6b73` | cancel dan error |

Prinsip visual:

- surface solid atau transparansi tipis; tidak setiap elemen memakai gradient atau backdrop blur;
- radius konsisten 12–16px;
- shadow halus hanya untuk layer yang memang terangkat;
- indigo hanya untuk pilihan aktif/focus;
- amber hanya untuk export;
- warna rute tetap boleh beragam karena merupakan output visual pengguna, bukan warna UI;
- label utama 13–14px dan bantuan 11–12px; hindari informasi penting dalam teks 9px.

### Sistem tombol dan state

Gunakan empat tingkat aksi:

- primary: export video;
- secondary: load sample, browse, play preview;
- quiet: restart, bantuan, toggle;
- destructive: cancel render.

Setiap tombol memiliki default, hover, focus-visible, active, dan disabled state. Press feedback menggunakan transform ringan sekitar `scale(0.97)` dengan transisi 150–220ms. Tidak ada animasi dekoratif pada setiap hover.

### Progressive disclosure

Appearance dan panduan ekspor menggunakan accordion native/semantik. Konten yang penting untuk memulai tetap terbuka; opsi lanjutan tertutup secara default setelah import. Accordion harus dapat diakses keyboard dan memiliki `aria-expanded` yang konsisten bila dikendalikan JavaScript.

### Status dan error

Status file, route summary, rendering progress, dan error diletakkan dekat dengan area yang menyebabkannya. Error parsing sebaiknya inline dan tidak hanya bergantung pada `alert`, tanpa mengubah format data atau aturan parsing yang sudah berjalan.

### Motion

- transisi UI di bawah 300ms;
- gunakan ease-out untuk entry dan feedback kontrol;
- progress render tetap linear;
- tidak ada efek perayaan setelah playback/render selesai;
- hormati `prefers-reduced-motion` untuk transisi dan feedback non-esensial.

## Batasan teknis

- Perubahan utama berada di `index.html` dan CSS inline yang sudah ada.
- `app.js` hanya diubah jika dibutuhkan untuk accordion, status inline, atau aksesibilitas; algoritma timeline/render tidak diubah.
- Tidak menambah dependency baru.
- Tidak mengubah format output atau state playback/export.
- Pertahankan library eksternal yang sudah dipakai.

## Verifikasi

Verifikasi manual di browser pada lebar 360px, 768px, dan 1280px atau lebih:

- import file dan load sample;
- lihat status file serta route summary;
- ubah filter tanggal dan judul;
- ubah aspect ratio, kualitas, durasi, camera, map, kendaraan, ukuran, dan warna;
- play, pause, restart, dan seek preview;
- mulai serta cancel render;
- pastikan preview dan export tetap berjalan setelah markup dipindahkan;
- pastikan tidak ada efek warna-warni setelah playback/render selesai;
- keyboard focus dan reduced-motion tetap dapat digunakan.

Static checks minimal:

- `node --check app.js`;
- pencarian ID DOM untuk memastikan semua selector yang digunakan JS masih ada;
- `rg` untuk memastikan tidak ada referensi efek confetti;
- validasi diff/format bila checkout memiliki Git.
