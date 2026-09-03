# Jejak Perjalanan Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah Timeline Visualizer PRO menjadi editor Jejak Perjalanan berbahasa Indonesia dengan tema Atlas Pagi dan Studio Fokus tanpa merusak impor, peta, playback, atau ekspor.

**Architecture:** `index.html` tetap menjadi satu shell statis yang menyimpan setiap ID yang dicari `app.js`. CSS lokal mendefinisikan token Atlas Pagi serta layout desktop/mobile; markup mengelompokkan kontrol ke Impor, Perjalanan, Format, dan Tampilan lanjutan. `app.js` mempertahankan mesin peta/export, hanya mengganti default tampilan/copy state yang perlu selaras dengan shell baru.

**Tech Stack:** HTML, CSS, JavaScript browser, Tailwind CDN, MapLibre GL, Turf.js, Lucide, Node test runner.

**Spec:** `docs/superpowers/specs/2026-08-29-jejak-perjalanan-redesign-design.md`

## Global Constraints

- Jangan menambah dependensi, backend, akun, penyimpanan cloud, onboarding, atau format MP4.
- Pertahankan semua runtime DOM ID, landmark `data-layout="studio"`/`data-area`, dan atribut aksesibilitas yang ada.
- Semua teks antarmuka pengguna berbahasa Indonesia; nama file input standar boleh tetap `Timeline.json` dan `CSV`.
- Gunakan Atlas Pagi: krem hangat, teks cokelat gelap, terakota untuk aksi utama, batas halus, dan gerak hanya sebagai umpan balik.
- Default gaya peta adalah `voyager`/Voyager Atlas; pilihan gaya lain tetap tersedia.
- Pengubahan rasio wajib mempertahankan `requestAnimationFrame(() => map.resize())`.
- Satu aksi periode memanggil `applyPeriodFilter()` tepat sekali.
- Penyelesaian harus dibuktikan oleh pemeriksaan Node dan browser; pemeriksaan statis tidak dianggap sebagai bukti browser.

---

### Task 1: Kunci kontrak redesign dengan tes merah

**Files:**
- Modify: `test/ui-contract.test.js:1-95`
- Modify: `index.html:1-972` (pada tugas berikutnya)
- Modify: `app.js:8-1776` (pada tugas berikutnya)

**Interfaces:**
- Consumes: `index.html`, `app.js`, dan array `runtimeIds` yang ada.
- Produces: tiga test kontrak baru yang mendeskripsikan shell Indonesia, default Voyager Atlas, pengelompokan pengaturan, dan keakuratan WebM.

- [x] **Step 1: Tambahkan test shell Indonesia dan Atlas Pagi yang gagal**

Tambahkan test setelah test landmark yang mencari atribut dan teks berikut:

```js
test('uses the Indonesian Atlas Pagi studio shell', () => {
  assert.match(html, /<html lang="id">/);
  assert.match(html, /<title>Jejak Perjalanan/);
  assert.match(html, /--atlas-canvas:\s*#f7f0e6/);
  assert.match(html, />Jejak Perjalanan</);
  assert.match(html, />Impor data perjalanan</);
  assert.match(html, />Tampilan lanjutan</);
});
```

- [x] **Step 2: Jalankan test untuk membuktikan merah**

Run: `node --test test/ui-contract.test.js`

Expected: FAIL pada `uses the Indonesian Atlas Pagi studio shell` karena `lang`, title, token, dan copy lama belum berubah.

- [x] **Step 3: Tambahkan test kontrak format dan default peta yang gagal**

Tambahkan test yang memverifikasi `currentStyle = 'voyager'`, tombol `data-style="voyager"` aktif, label `Voyager Atlas`, `btn-export-mp4` tetap ada, dan UI memuat `WebM` tetapi tidak memuat `Export MP4`.

```js
test('defaults to Voyager Atlas and describes the real export format', () => {
  assert.match(app, /let currentStyle = 'voyager'/);
  assert.match(html, /data-style="voyager"[^>]*style-option active/);
  assert.match(html, />Voyager Atlas</);
  assert.match(html, /id="btn-export-mp4"/);
  assert.match(html, />Ekspor video WebM</);
  assert.doesNotMatch(html, />Export MP4</);
});
```

- [x] **Step 4: Jalankan test dan pastikan gagal karena perilaku baru belum ada**

Run: `node --test test/ui-contract.test.js`

Expected: FAIL pada kedua test baru; lima test lama tetap lulus.

- [x] **Step 5: Tidak membuat commit**

Direktori ini tidak memiliki `.git`; simpan bukti output test di catatan kerja, tanpa mencoba `git add` atau `git commit`.

### Task 2: Bangun shell Atlas Pagi dan Studio Fokus

**Files:**
- Modify: `index.html:1-972`
- Test: `test/ui-contract.test.js:1-130`

**Interfaces:**
- Consumes: `runtimeIds`, selector kelas (`.period-btn`, `.aspect-btn`, `.quality-btn`, `.camera-mode-btn`, `.style-option`, `.vehicle-model-btn`, `.vehicle-size-btn`, `.color-btn`), dan `data-*` yang dibaca `app.js`.
- Produces: struktur HTML berbahasa Indonesia yang memelihara semua ID/kelas/atribut tersebut dan CSS token `--atlas-*`.

- [x] **Step 1: Ganti token dan fondasi CSS tanpa mengubah ukuran target sentuh**

Ganti `:root` dengan token Atlas Pagi dan tambahkan kelas komponen untuk permukaan, panel, tombol sekunder, serta sticky preview. Tetap gunakan transisi properti spesifik dan `:focus-visible`.

```css
:root {
  --atlas-canvas: #f7f0e6;
  --atlas-surface: #fffaf2;
  --atlas-raised: #f1e4d1;
  --atlas-border: #dfcdb8;
  --atlas-ink: #302418;
  --atlas-muted: #7a6756;
  --atlas-accent: #ae5b35;
  --atlas-accent-strong: #8e4025;
  --atlas-export: #a95c2e;
  --atlas-danger: #b33e3e;
}

body { background: var(--atlas-canvas); color: var(--atlas-ink); }
.app-panel { background: var(--atlas-surface); border-color: var(--atlas-border); box-shadow: 0 10px 24px rgba(87, 59, 34, .08); }
```

- [x] **Step 2: Ubah metadata dan header menjadi Indonesia**

Set `lang="id"`, title dan description Indonesia, lalu ganti branding/header menjadi `Jejak Perjalanan`, ringkasan fungsi, tautan `Cara mengekspor`, dan tombol `Muat contoh`. Pertahankan ID `btn-header-sample` dan `how-to-export`.

- [x] **Step 3: Tata ulang markup ke Studio Fokus tanpa menghapus kontrak DOM**

Pertahankan tiga area berikut dengan data attribute yang sama:

```html
<main data-layout="studio" class="app-grid ...">
  <section data-area="import" ...>...</section>
  <section data-area="preview" aria-label="Pratinjau video" ...>...</section>
  <aside data-area="settings" ...>
    <section data-panel="journey" ...>...</section>
    <section data-panel="format" ...>...</section>
    <details data-panel="appearance" ...>...</details>
  </aside>
</main>
```

Jaga `preview` sebelum `settings` di DOM, karena `app.js` tetap menegaskan urutan keyboard mobile. Terjemahkan semua teks yang terlihat, pertahankan ID kontrol dan selector kelas, dan pindahkan opsi kamera/peta/kendaraan/warna ke `details` Tampilan lanjutan.

- [x] **Step 4: Selaraskan peta awal dan label nyata WebM**

Aktifkan pilihan Voyager Atlas di markup, sementara pilihan Flighty Dark tidak aktif. Ubah copy tombol/status ekspor menjadi `Ekspor video WebM` dan `Menyiapkan video WebM`; pertahankan ID `btn-export-mp4` demi event listener.

- [x] **Step 5: Jalankan test kontrak hingga hijau**

Run: `node --test test/ui-contract.test.js`

Expected: seluruh test lama dan test Task 1 lulus; tidak ada ID duplikat atau kontrak landmark yang hilang.

- [x] **Step 6: Tidak membuat commit**

Direktori ini tidak memiliki `.git`; catat perubahan file dan hasil test, tanpa menjalankan perintah commit.

### Task 3: Selaraskan state JavaScript dan copy status

**Files:**
- Modify: `app.js:8-1776`
- Modify: `test/ui-contract.test.js:1-150`

**Interfaces:**
- Consumes: `MAP_STYLES.voyager`, tombol HTML yang mempertahankan `data-style`, dan fungsi `setFileStatus`, `applyPeriodFilter`, `exportVideo916`.
- Produces: state default `voyager`, teks status Indonesia, dan contract test yang memastikan pemfilteran periode satu kali.

- [x] **Step 1: Tambahkan test merah untuk default state dan pemfilteran tunggal**

Tambahkan test source-level yang membatasi blok `setPeriodActive` sampai deklarasi `inputStartDate`, lalu menghitung pemanggilan literal `applyPeriodFilter();`.

```js
test('filters a selected period once', () => {
  const block = app.match(/function setPeriodActive[\s\S]*?const inputStartDate/)[0];
  assert.equal((block.match(/applyPeriodFilter\(\);/g) || []).length, 1);
});
```

Run: `node --test test/ui-contract.test.js`

Expected: test default Voyager Atlas masih gagal sebelum `app.js` diubah; test pemfilteran tunggal lulus atau mengungkap regresi nyata.

- [x] **Step 2: Ubah default state dan nama fallback**

Ganti inisialisasi dan fallback ke nilai berikut tanpa mengganti kunci style atau fungsi parser:

```js
let currentStyle = 'voyager';
let journeyTitle = 'Jejak Perjalanan Saya';
```

Ubah `setFileStatus('Sample Loaded (39 Flights)', 'success')` menjadi `setFileStatus('Contoh dimuat (39 penerbangan)', 'success')`; gunakan `penerbangan` pada status file bila input dimuat. Pertahankan pesan galat Indonesia yang sudah aman.

- [x] **Step 3: Amankan akses peta pada pergantian gaya dan warna**

Pertahankan pemulihan `map.once('idle', restoreMapLayersAndData)`. Tambahkan guard minimal di handler gaya atau `updateLayerColors()` agar tidak memanggil method peta bila `map` belum tersedia, tanpa mengubah hasil pada peta yang sudah siap.

```js
if (!map) return;
```

- [x] **Step 4: Jalankan pemeriksaan JavaScript dan seluruh test**

Run: `node --check app.js && node --check test/ui-contract.test.js && node --test test/ui-contract.test.js`

Expected: exit 0, seluruh test lulus, dan test period filter membuktikan satu pemanggilan.

- [x] **Step 5: Tidak membuat commit**

Direktori ini tidak memiliki `.git`; simpan perubahan lokal dan hasil pemeriksaan tanpa commit.

### Task 4: Verifikasi browser Studio Fokus

**Files:**
- Modify: none unless browser menemukan regresi yang direproduksi dan telah diberi test.
- Test: browser pada `http://127.0.0.1:4173/`

**Interfaces:**
- Consumes: server statis, MapLibre CDN, data contoh, dan kontrak DOM dari Task 1–3.
- Produces: bukti ukuran responsif dan alur impor/pengaturan/pratinjau/ekspor atau daftar batasan lingkungan yang eksplisit.

- [x] **Step 1: Jalankan server statis lokal dan buka aplikasi**

Run: `python3 -m http.server 4173 --bind 127.0.0.1`

Expected: server lokal memberikan `HTTP 200` untuk `index.html`.

- [x] **Step 2: Uji alur contoh dan semua pengaturan pada 1280px**

Klik Muat contoh; pilih periode, tanggal kustom, rasio, kualitas, durasi manual/otomatis, tiga kamera, lima gaya peta, model/ukuran kendaraan, palet dan warna kustom. Pastikan ringkasan, peta, marker, dan status berubah tanpa error console.

- [x] **Step 3: Uji playback dan ekspor**

Uji tombol putar/jeda, klik preview, Enter/Spasi, seek dengan klik/panah/Home/End, mulai ulang, mulai ekspor, lalu batal. Konfirmasikan label WebM dan progres/batal; jangan mengklaim berkas MP4 dibuat.

- [x] **Step 4: Uji responsif dan fokus**

Periksa 360px, 768px, dan 1280px. Pastikan pada layar kecil urutan visual/fokus Impor → Pratinjau → Pengaturan, pada desktop preview sticky, dan setiap kontrol dapat menerima fokus.

- [x] **Step 5: Laporan bukti tanpa commit**

Laporkan pemeriksaan statis terpisah dari browser/MapLibre/MediaRecorder. Tidak membuat commit karena direktori tidak memiliki `.git`.
