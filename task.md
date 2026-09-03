# MapStory - Development Task Board

**Status:** Active backlog  
**Versi:** 1.2  
**Diperbarui:** 2026-08-31  
**Rujukan:** `spec.md`, `requirements.md`, `design.md`  
**Aturan status:** `[ ]` belum dimulai, `[-]` sedang dikerjakan, `[x]` selesai dan diverifikasi.

## 1. Cara Menggunakan Dokumen Ini

1. Pilih satu task yang siap dikerjakan dan ubah statusnya menjadi `[-]`.
2. Pastikan requirement terkait, risiko, dan kriteria penerimaannya jelas sebelum mengubah kode.
3. Tambahkan atau perbarui test yang relevan sebelum/bersamaan dengan perubahan perilaku.
4. Jalankan verifikasi otomatis dan pemeriksaan browser yang sesuai.
5. Catat hasil verifikasi singkat pada task, ubah menjadi `[x]`, lalu perbarui dokumen produk bila perilaku, desain, atau batasan berubah.

Task yang mengubah DOM wajib memeriksa `test/ui-contract.test.js`. Task yang mengubah parsing, peta, playback, atau ekspor juga wajib memperoleh pemeriksaan browser karena test kontrak bersifat statis.

## 2. Definition of Ready

Sebuah task dapat dimulai bila:

- Ada requirement ID yang terkait di `requirements.md`.
- Perilaku saat ini dan hasil yang diharapkan dapat dijelaskan.
- File yang kemungkinan diubah telah diidentifikasi.
- Risiko kompatibilitas, privasi, atau kontrak DOM telah dipertimbangkan.
- Cara verifikasi otomatis dan manual sudah diketahui.

## 3. Definition of Done

Sebuah task dianggap selesai bila:

- Implementasi memenuhi kriteria penerimaan requirement terkait.
- Tidak ada perubahan kontrak DOM tak disengaja; `test/ui-contract.test.js` lulus atau diperbarui secara sengaja.
- `node --check app.js`, `node --check test/ui-contract.test.js`, dan `node --test test/ui-contract.test.js` lulus bila perubahan menyentuh aplikasi.
- Alur browser yang terdampak telah diuji pada viewport yang relevan.
- Copy UI tetap berbahasa Indonesia dan format keluaran disebut WebM.
- `spec.md`, `requirements.md`, dan/atau `design.md` diperbarui jika perubahan mengubah kontrak produk.
- Tidak ada penambahan backend, unggahan data perjalanan, atau dependensi baru tanpa keputusan eksplisit.

## 4. Milestone 0 - Dokumentasi dan Baseline

**Tujuan:** Menjadikan keadaan aplikasi saat ini dapat dipahami dan aman untuk dikembangkan.

- [x] **DOC-01 - Buat dokumentasi produk inti**
  - **Requirement:** NFR-07
  - **Files:** `spec.md`, `requirements.md`, `design.md`, `task.md`
  - **Hasil:** Dokumentasi menjelaskan produk, requirements, desain, kontrak runtime, dan roadmap.
  - **Verifikasi:** Tautan antardokumen dan istilah utama konsisten.

- [x] **DATA-00 - Jadikan impor Timeline sebagai satu-satunya sumber perjalanan**
  - **Requirement:** FR-01, FR-02, FR-03, FR-04, NFR-01, NFR-04, NFR-07
  - **Files:** `index.html`, `app.js`, `test/ui-contract.test.js`, `spec.md`, `requirements.md`, `design.md`, `.github/instructions/jejak-perjalanan.instructions.md`
  - **Hasil:** Data contoh, tombol contoh, parser CSV, dan basis data bandara dihapus. Aplikasi menerima JSON Timeline Google Maps saja, menolak file non-JSON, dan memulai animasi setelah peta siap.
  - **Verifikasi:** `node --check app.js`, `node --check test/ui-contract.test.js`, `node --test test/ui-contract.test.js`; browser dengan JSON Timeline valid, JSON tanpa rute, dan CSV yang dijatuhkan ke drop zone.

- [x] **UX-00 - Rapikan shell studio dan interaksi pratinjau**
  - **Requirement:** FR-01, FR-07, FR-09, FR-10, NFR-01, NFR-02, NFR-04, NFR-07
  - **Files:** `index.html`, `app.js`, `test/ui-contract.test.js`, `spec.md`, `requirements.md`, `design.md`, `README.md`
  - **Hasil:** Footer global dihapus; informasi privasi tetap tersedia dekat area impor. Mockup tanpa data menampilkan pesan eksplisit. Tautan panduan header tidak memakai hover gelap dan membuka panduan impor saat diklik. Atribusi peta dipertahankan oleh kontrol MapLibre ringkas. Rute tetap terlihat saat perpindahan koordinat pada semua gaya peta, dan pratinjau yang selesai dapat diputar ulang langsung dari mockup atau tombol Putar.
  - **Verifikasi:** Node syntax checks, UI contract tests, browser untuk keadaan kosong, hover/tautan panduan, atribusi peta, pergantian gaya peta, dan replay pratinjau.

- [ ] **BASE-01 - Rekam baseline runtime dan kompatibilitas browser**
  - **Requirement:** NFR-04, NFR-06, NFR-07
  - **Files:** `app.js`, `index.html`, `test/ui-contract.test.js`, opsional `docs/verification/`
  - **Langkah:** Jalankan pemeriksaan Node; buka aplikasi dengan server statis; unggah JSON Timeline valid; verifikasi animasi mulai otomatis, lalu uji playback dan ekspor pada browser target.
  - **Kriteria penerimaan:** Hasil test, versi browser, dukungan WebGL/MediaRecorder, serta keterbatasan yang ditemukan dicatat.
  - **Verifikasi:** Node checks + browser desktop + satu browser mobile atau emulasi mobile.

- [ ] **BASE-02 - Tetapkan browser target dan kebijakan fallback ekspor**
  - **Requirement:** NFR-06
  - **Files:** `requirements.md`, `spec.md`, bila perlu `app.js` dan UI
  - **Langkah:** Tentukan browser/versi yang didukung untuk pratinjau dan ekspor; putuskan pengalaman ketika `MediaRecorder`, WebGL, atau codec tidak tersedia.
  - **Kriteria penerimaan:** Produk tidak gagal diam-diam pada browser yang tidak didukung; pengguna mendapat pesan tindakan yang jelas.
  - **Verifikasi:** Uji capability detection atau simulasi kondisi API yang tidak tersedia.

## 5. Milestone 1 - Keandalan Data dan Impor

**Tujuan:** Membuat input nyata lebih tahan terhadap variasi data dan lebih mudah didiagnosis.

- [ ] **DATA-01 - Tambahkan test unit parser Timeline JSON**
  - **Requirement:** FR-03, FR-04, NFR-07
  - **Files:** `app.js`, `test/` (test baru atau perluasan `ui-contract.test.js`)
  - **Langkah:** Ekstrak fungsi parser ke unit yang dapat diuji bila dibutuhkan; buat fixture minimal untuk JSON `semanticSegments`, JSON `timelineObjects`, koordinat E7, serta input kosong/rusak.
  - **Kriteria penerimaan:** Kasus parser kritis diuji tanpa membutuhkan MapLibre atau DOM penuh.
  - **Verifikasi:** `node --test` mencakup seluruh fixture baru.

- [ ] **DATA-03 - Perjelas laporan impor dan data yang dilewati**
  - **Requirement:** FR-03, FR-04, NFR-02
  - **Files:** `app.js`, `index.html`, `test/`
  - **Langkah:** Hitung jumlah segmen yang valid, dilewati, dan alasan utama (contoh: koordinat tidak lengkap atau struktur Timeline tidak didukung); tampilkan ringkasan yang tidak membocorkan isi lokasi secara berlebihan.
  - **Kriteria penerimaan:** Pengguna dapat membedakan file kosong dari file yang sebagian datanya tidak didukung.
  - **Verifikasi:** Fixture dengan campuran data valid/tidak valid + pembacaan status dengan screen reader/ARIA.

- [ ] **DATA-04 - Rancang strategi penamaan lokasi yang skalabel**
  - **Requirement:** FR-03, NFR-05
  - **Files:** `spec.md`, `requirements.md`, `app.js` atau aset data baru bila disetujui
  - **Langkah:** Bandingkan opsi penamaan lokasi dari Timeline JSON, geocoding yang memerlukan jaringan, dan label koordinat lokal; pilih solusi yang tidak melanggar privasi lokal tanpa keputusan eksplisit.
  - **Kriteria penerimaan:** Keputusan terdokumentasi beserta ukuran aset, lisensi data, privasi, offline behavior, dan dampak performa.
  - **Verifikasi:** Review desain sebelum implementasi.

- [ ] **DATA-05 - Tambahkan validasi ukuran file dan feedback progres baca**
  - **Requirement:** FR-02, FR-05, NFR-04
  - **Files:** `app.js`, `index.html`, `test/`
  - **Langkah:** Definisikan batas file yang realistis untuk browser target dan tampilkan proses baca bagi file besar jika diperlukan.
  - **Kriteria penerimaan:** File yang terlalu besar tidak membuat aplikasi tampak hang tanpa status; penolakan menjelaskan tindakan pengguna.
  - **Verifikasi:** Browser dengan fixture besar atau file sintetis; pastikan tidak ada regresi input normal.

## 6. Milestone 2 - Kualitas Pratinjau dan Playback

**Tujuan:** Menjaga animasi rute akurat, responsif, dan mudah dikontrol.

- [ ] **PLAY-01 - Tambahkan test deterministik untuk perhitungan durasi dan interpolasi**
  - **Requirement:** FR-06, FR-08, FR-10, NFR-05
  - **Files:** `app.js`, `test/`
  - **Langkah:** Uji batas bawah/atas `computeAutoDuration`, fungsi `lerp`, `lerpAngle`, `normalizeAngle`, dan hasil dasar rute kecil.
  - **Kriteria penerimaan:** Sudut yang melewati 0/360 derajat terinterpolasi melalui jalur terpendek; durasi tetap berada pada rentang 12-60 detik.
  - **Verifikasi:** `node --test` dengan kasus edge.

- [ ] **PLAY-02 - Perbaiki tampilan ketika filter menghasilkan nol segmen**
  - **Requirement:** FR-05, FR-07, NFR-02
  - **Files:** `app.js`, `index.html`, `test/`
  - **Langkah:** Evaluasi fallback seluruh data saat filter kosong; bila membingungkan, tampilkan keadaan kosong eksplisit dan tombol kembali ke semua perjalanan atau pertahankan fallback dengan copy yang transparan.
  - **Kriteria penerimaan:** Pengguna tidak mengira filter berhasil jika sebenarnya aplikasi kembali memakai seluruh data tanpa pemberitahuan.
  - **Verifikasi:** Browser dengan rentang tanggal yang tidak memiliki data dan test state terkait.

- [ ] **PLAY-03 - Sinkronkan state aksesibilitas playback secara menyeluruh**
  - **Requirement:** FR-10, NFR-02
  - **Files:** `app.js`, `index.html`, `test/ui-contract.test.js`
  - **Langkah:** Tinjau label, `aria-pressed`/state, nilai seek bar, status putar/jeda, serta perilaku fokus setelah tombol atau pratinjau diaktifkan.
  - **Kriteria penerimaan:** Pembaca layar dapat mengetahui status playback dan posisi progres tanpa mengandalkan visual.
  - **Verifikasi:** Keyboard manual + inspeksi accessibility tree/browser + test kontrak.

- [ ] **PLAY-04 - Uji performa rute panjang dan tentukan batas pengalaman**
  - **Requirement:** FR-06, FR-07, NFR-05
  - **Files:** `app.js`, `requirements.md`, opsional `test/`
  - **Langkah:** Buat data sintetis dengan banyak segmen dan ukur respons filter, playback, serta penggunaan memori; tetapkan strategi sampling atau batas bila diperlukan.
  - **Kriteria penerimaan:** Aplikasi tidak macet tanpa umpan balik pada skenario yang masih berada dalam batas produk yang disepakati.
  - **Verifikasi:** Profiling browser dan dokumentasi ambang/batas yang dipilih.

## 7. Milestone 3 - Ekspor yang Andal dan Jujur

**Tujuan:** Membuat hasil ekspor, pembatalan, dan kompatibilitas format dapat diprediksi.

- [ ] **EXPORT-01 - Tambahkan capability check sebelum ekspor**
  - **Requirement:** FR-11, NFR-06
  - **Files:** `app.js`, `index.html`, `test/`
  - **Langkah:** Deteksi `HTMLCanvasElement.captureStream`, `MediaRecorder`, dan jenis MIME yang tersedia sebelum menjalankan ekspor.
  - **Kriteria penerimaan:** Browser tanpa kemampuan wajib menerima status galat yang jelas dan tombol ekspor tidak memulai proses yang pasti gagal.
  - **Verifikasi:** Unit test capability helper + browser target/fallback tersimulasi.

- [ ] **EXPORT-02 - Pisahkan renderer marker ekspor berdasarkan model kendaraan**
  - **Requirement:** FR-09, FR-11
  - **Files:** `app.js`, `test/`
  - **Langkah:** Saat ini frame ekspor menggambar siluet pesawat meskipun marker pratinjau dapat berupa mobil, kereta, kapal, atau panah. Buat renderer canvas yang mengikuti model marker terpilih.
  - **Kriteria penerimaan:** Marker pada video ekspor konsisten dengan pilihan kendaraan pengguna.
  - **Verifikasi:** Ekspor atau capture setiap model dengan inspeksi frame hasil.

- [ ] **EXPORT-03 - Perbaiki lifecycle MediaRecorder dan pembatalan**
  - **Requirement:** FR-11, NFR-04
  - **Files:** `app.js`, `test/`
  - **Langkah:** Pastikan event `onstop`, pembatalan, kegagalan recorder, object URL, dan reset UI hanya berjalan sekali pada semua jalur selesai/gagal/batal.
  - **Kriteria penerimaan:** Tidak ada unduhan setelah pembatalan; state tombol/progres pulih setelah error maupun keberhasilan.
  - **Verifikasi:** Browser: sukses, batal awal, batal pertengahan, exception recorder; tambahkan helper test bila memungkinkan.

- [ ] **EXPORT-04 - Tambahkan metadata hasil ekspor pada UI**
  - **Requirement:** FR-08, FR-11
  - **Files:** `index.html`, `app.js`, `design.md`, `test/`
  - **Langkah:** Tampilkan resolusi aktual, fps, durasi, dan format WebM sebelum ekspor sebagai ringkasan yang mudah dipindai.
  - **Kriteria penerimaan:** Ringkasan selalu sesuai dengan rasio/kualitas/durasi state saat ini.
  - **Verifikasi:** Ubah seluruh kombinasi rasio dan kualitas pada browser dan test unit fungsi perhitungan dimensi.

- [ ] **EXPORT-05 - Evaluasi kebutuhan MP4 sebagai keputusan produk terpisah**
  - **Requirement:** Non-goal saat ini; memerlukan pembaruan FR-11 bila disetujui
  - **Files:** `spec.md`, `requirements.md`, `design.md`, rancangan teknis
  - **Langkah:** Jangan mengganti label tombol menjadi MP4. Jika pengguna bisnis benar-benar membutuhkan MP4, evaluasi codec browser, transcoding lokal, ukuran bundle, lisensi, performa, dan fallback lintas browser.
  - **Kriteria penerimaan:** Ada keputusan produk/teknis tertulis sebelum implementasi format baru.
  - **Verifikasi:** Review keputusan; bukan task implementasi langsung.

## 8. Milestone 4 - UX, Aksesibilitas, dan Responsive QA

**Tujuan:** Memastikan studio nyaman digunakan pada layar dan metode input yang berbeda.

- [ ] **UX-01 - Jalankan audit keyboard dan screen reader**
  - **Requirement:** NFR-02
  - **Files:** `index.html`, `app.js`, `test/ui-contract.test.js`
  - **Langkah:** Audit urutan Tab, fokus terlihat, Enter/Spasi, summary panduan, grup pilihan, seek bar, dan status file/ekspor.
  - **Kriteria penerimaan:** Tidak ada keyboard trap; urutan fokus selaras urutan kerja; state dinarasikan dengan jelas.
  - **Verifikasi:** Browser desktop + screen reader yang tersedia.

- [ ] **UX-02 - Jalankan audit kontras Atlas Pagi**
  - **Requirement:** NFR-02, requirements desain
  - **Files:** `index.html`, `design.md`
  - **Langkah:** Periksa kombinasi teks, status sukses/galat, tombol aktif, label kecil, dan HUD terhadap latarnya.
  - **Kriteria penerimaan:** Kombinasi teks penting memenuhi target WCAG yang disepakati; perbaikan tidak menghilangkan arah visual Atlas Pagi.
  - **Verifikasi:** Accessibility inspector atau contrast analyzer.

- [ ] **UX-03 - Tambahkan pengujian responsive yang dapat direproduksi**
  - **Requirement:** NFR-03, NFR-07
  - **Files:** `test/`, konfigurasi test baru bila disetujui
  - **Langkah:** Pilih pendekatan browser automation yang sesuai; rekam smoke test pada 360px, 768px, dan 1280px untuk landmark, overflow, dan urutan studio.
  - **Kriteria penerimaan:** Regresi layout kritis dapat dideteksi tanpa inspeksi manual penuh setiap kali.
  - **Verifikasi:** Jalankan otomatis lokal dan tinjau screenshot/hasil semantik.

- [ ] **UX-04 - Tinjau copy panduan impor dengan data Google Timeline aktual**
  - **Requirement:** FR-02, NFR-02
  - **Files:** `index.html`, `design.md`
  - **Langkah:** Verifikasi langkah Android/iOS terhadap versi Google Maps yang relevan dan sesuaikan jika menu berubah, dengan bahasa yang singkat.
  - **Kriteria penerimaan:** Panduan tidak mengklaim menu yang tidak tersedia dan tetap membedakan file yang didukung aplikasi.
  - **Verifikasi:** Uji manual perangkat atau dokumentasi resmi terbaru sebelum merilis copy.

## 9. Milestone 5 - Arsitektur dan Rilis

**Tujuan:** Menyiapkan basis kode untuk fitur bertambah tanpa mengorbankan keamanan perubahan.

- [ ] **ARCH-01 - Modularisasi `app.js` secara bertahap**
  - **Requirement:** NFR-07
  - **Files:** `app.js`, modul baru bila dibutuhkan, `index.html`, `test/`
  - **Langkah:** Pisahkan parsing/data, map renderer, playback, exporter, dan UI bindings tanpa mengubah perilaku publik.
  - **Kriteria penerimaan:** Tidak ada perubahan UX yang tidak direncanakan; test yang ada tetap lulus; tiap modul memiliki tanggung jawab jelas.
  - **Risiko:** Kontrak global dan urutan inisialisasi MapLibre.
  - **Verifikasi:** Test regresi, browser smoke test, dan diff kontrak DOM.

- [ ] **ARCH-02 - Tambahkan lint/format tooling minimal**
  - **Requirement:** NFR-07
  - **Files:** konfigurasi tooling baru, `package.json` bila disetujui, source/test
  - **Langkah:** Tentukan formatter/linter yang ringan; jangan menambah tool tanpa skrip dan dokumentasi cara menjalankannya.
  - **Kriteria penerimaan:** Pemeriksaan konsisten dapat dijalankan satu perintah dan tidak merusak gaya inline/HTML yang ada.
  - **Verifikasi:** Jalankan pada seluruh workspace dan dokumentasikan output bersih.

- [ ] **ARCH-03 - Tentukan strategi aset dan ketahanan CDN**
  - **Requirement:** NFR-04, NFR-06
  - **Files:** `spec.md`, `requirements.md`, `index.html`, aset lokal bila disetujui
  - **Langkah:** Evaluasi risiko library CDN, tile eksternal, font, CSP, dan mode jaringan terbatas. Putuskan apakah pinning, fallback, atau self-hosting diperlukan.
  - **Kriteria penerimaan:** Keputusan mendokumentasikan availability, ukuran, lisensi, cache, dan pengalaman kegagalan.
  - **Verifikasi:** Uji jaringan offline/terbatas sesuai keputusan.

- [ ] **RELEASE-01 - Buat checklist rilis manual**
  - **Requirement:** seluruh P0; NFR-07
  - **Files:** `docs/release-checklist.md` atau bagian rilis baru dalam dokumen ini
  - **Langkah:** Susun checklist untuk smoke test data, setting, playback, ekspor, responsive, aksesibilitas, privacy copy, dan attribution peta.
  - **Kriteria penerimaan:** Checklist dapat dilakukan oleh kontributor lain tanpa pengetahuan implisit.
  - **Verifikasi:** Jalankan checklist untuk satu kandidat rilis dan simpan bukti hasil.

## 10. Backlog P2 - Hanya Setelah Keputusan Produk

- [ ] **P2-01 - Simpan preset proyek lokal**
  - Evaluasi penyimpanan `localStorage` untuk judul dan pengaturan, tanpa menyimpan file riwayat mentah kecuali pengguna memahami konsekuensinya.

- [ ] **P2-02 - Tambahkan pengurutan atau penyuntingan segmen**
  - Rancang UI yang memungkinkan menghapus/mengurutkan segmen sebelum ekspor; tetapkan bagaimana perubahan memengaruhi tanggal, jarak, transit, dan HUD.

- [ ] **P2-03 - Tambahkan template tampilan video**
  - Rancang template yang memodifikasi HUD, warna, dan framing tanpa menduplikasi logika export atau merusak aksesibilitas.

- [ ] **P2-04 - Tambahkan dukungan bahasa tambahan**
  - Definisikan strategi i18n dan source of truth copy sebelum mencampur string di `app.js`/`index.html`.

- [ ] **P2-05 - Evaluasi PWA/offline shell**
  - Hanya dilakukan setelah strategi CDN/tile dan ukuran data diputuskan; peta online tetap menjadi dependensi yang harus dikomunikasikan.

## 11. Log Keputusan

| Tanggal | Keputusan | Alasan | Dampak |
| --- | --- | --- | --- |
| 2026-08-30 | WebM tetap menjadi format output baseline | `MediaRecorder` menghasilkan WebM dalam implementasi sekarang | Copy UI, spec, dan test tidak boleh menyebut MP4 sebagai hasil nyata |
| 2026-08-30 | Pemrosesan file tetap lokal di browser | Privasi riwayat perjalanan adalah nilai inti produk | Tidak ada backend/unggahan tanpa keputusan produk baru |
| 2026-08-30 | Voyager Atlas adalah gaya peta default | Selaras dengan tema Atlas Pagi dan kontrak UI saat ini | Perubahan default perlu memperbarui test dan dokumen |
| 2026-08-30 | Kontrak DOM diuji secara statis | `app.js` bergantung langsung pada ID/selector markup | Refactor HTML harus menjalankan dan menjaga test kontrak |
| 2026-08-30 | Timeline Google Maps JSON adalah satu-satunya input | Produk harus membuat animasi hanya dari file perjalanan pribadi pengguna | Data contoh, CSV/Flighty, dan rute bawaan tidak boleh diperkenalkan kembali |
| 2026-08-30 | Footer global dihapus dari studio | Informasi privasi sudah ditempatkan dekat tindakan impor dan footer menghabiskan ruang mobile | Shell berakhir setelah konten informasi; tidak ada footer baru tanpa keputusan desain |
| 2026-08-30 | Atribusi peta dipertahankan di dalam MapLibre | CARTO, OpenStreetMap, dan Esri memerlukan atribusi sesuai gaya peta | Kontrol atribusi ringkas harus tetap aktif dan tidak boleh disembunyikan |
| 2026-08-30 | Tautan panduan header membuka panduan impor | Anchor saja dapat membawa pengguna ke panel yang masih tertutup | Klik tetap menuju `#how-to-export` dan mengubah panduan menjadi terbuka |
| 2026-08-31 | Basemap memakai PMTiles self-hosted | Menghapus ketergantungan tile publik dan menjaga canvas ekspor bebas CORS | Deploy wajib menyediakan basemap vektor Protomaps di `tiles/indonesia.pmtiles` melalui server yang mendukung byte-range request |

## 12. Catatan Pelaksanaan

- Workspace baseline saat dokumen ini dibuat tidak memiliki metadata Git. Jangan membuat asumsi tentang branch, commit, atau mekanisme CI sebelum repository Git tersedia.
- Dokumen historis redesign berada di `docs/superpowers/specs/` dan `docs/superpowers/plans/`. Dokumen root ini adalah source of truth ringkas untuk pengembangan berikutnya; bila ada konflik, lakukan review keputusan sebelum mengubah kode.
- Setiap fitur besar sebaiknya dimulai dengan task baru yang menautkan requirement, design impact, files, risiko, dan bukti verifikasi.
