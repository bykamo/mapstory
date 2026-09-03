# Studio Split-View Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah Timeline Visualizer PRO menjadi editor split-view yang mudah dipakai di desktop dan HP tanpa mengubah algoritma timeline, playback, atau export.

**Architecture:** `index.html` tetap menjadi shell aplikasi dan sumber CSS, tetapi isi `<main>` dipecah menjadi grid-area `import`, `preview`, dan `settings`. Semua ID DOM yang dibaca `app.js` dipertahankan. `app.js` hanya menerima perubahan kecil untuk status file inline dan keyboard interaction pada preview bila diperlukan.

**Tech Stack:** HTML semantik, CSS inline, Tailwind CDN yang sudah ada, Lucide, MapLibre GL JS, Turf.js, vanilla JavaScript, Node built-in `node:test`.

**Spec:** `docs/superpowers/specs/2026-08-26-studio-split-view-redesign-design.md`

## Global Constraints

- Perubahan utama berada di `index.html` dan CSS inline yang sudah ada.
- `app.js` hanya diubah jika dibutuhkan untuk accordion, status inline, atau aksesibilitas; algoritma timeline/render tidak diubah.
- Tidak menambah dependency baru.
- Tidak mengubah format output atau state playback/export.
- Pertahankan library eksternal yang sudah dipakai.
- Pertahankan semua ID DOM yang digunakan oleh `app.js`.
- Kontrol interaktif pada mobile memiliki tinggi minimal 42–44px.
- Tidak ada efek perayaan setelah playback atau render selesai.
- Checkout ini tidak memiliki metadata Git; langkah commit dicatat sebagai checkpoint dan hanya dijalankan jika Git tersedia.

## File Map

- Modify: `index.html` — shell, struktur grid, markup panel, CSS token, responsive rules, button states, reduced-motion rules.
- Modify: `app.js` — inline file status dan keyboard activation untuk preview jika diperlukan; tidak mengubah algoritma data/render.
- Create: `test/ui-contract.test.js` — smoke test kecil untuk landmark layout, ID DOM runtime, dan kontrak aksesibilitas dasar.
- Create: `docs/superpowers/specs/2026-08-26-studio-split-view-redesign-design.md` — spesifikasi yang sudah disetujui.
- Create: `docs/superpowers/plans/2026-08-26-studio-split-view-redesign.md` — rencana ini.

### Task 1: Tambahkan smoke test kontrak UI sebelum markup berubah

**Files:**
- Create: `test/ui-contract.test.js`

**Interfaces:**
- Consumes: `index.html` dari root checkout.
- Produces: tiga test Node yang gagal pada layout lama dan melindungi ID DOM yang dibutuhkan runtime.

- [ ] **Step 1: Tulis test yang mendefinisikan kontrak layout baru**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const runtimeIds = [
  'btn-browse-files', 'btn-cancel-export', 'btn-duration-auto',
  'btn-export-mp4', 'btn-header-sample', 'btn-period-2025',
  'btn-period-all', 'btn-period-custom', 'btn-play-pause', 'btn-quick-sample',
  'btn-restart', 'current-size-display', 'current-style-label',
  'current-vehicle-display', 'custom-color-picker', 'custom-date-inputs',
  'drop-zone', 'duration-slider', 'duration-val', 'dynamic-island',
  'empty-state-overlay', 'export-percent', 'export-progress-fill',
  'export-status-box', 'file-input', 'file-status-badge', 'guide-chevron',
  'guide-content', 'hud-date', 'hud-distance-live', 'hud-flight-name',
  'hud-from-code', 'hud-leg-counter', 'hud-overlay', 'hud-route-cities',
  'hud-to-code', 'hud-transport-icon', 'input-end-date', 'input-start-date',
  'ios-home-bar', 'island-pulse-dot', 'island-status-text',
  'journey-title-input', 'map-viewport', 'offscreen-video-canvas',
  'period-summary-text', 'phone-frame-box', 'play-btn-text', 'play-icon',
  'player-time-curr', 'player-time-total', 'route-color-val',
  'route-summary-pill', 'tap-feedback-icon', 'tap-feedback-overlay',
  'timeline-progress-fill', 'timeline-seek-bar', 'toggle-guide-btn'
];

test('preserves runtime DOM IDs', () => {
  for (const id of runtimeIds) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `missing #${id}`);
  }
});

test('exposes studio grid landmarks', () => {
  for (const marker of [
    'data-layout="studio"',
    'data-area="import"',
    'data-area="preview"',
    'data-area="settings"'
  ]) {
    const escaped = marker.replace(/[.*+?^${}()|[\\]\\]/g, '\\\\$&');
    assert.match(html, new RegExp(escaped));
  }
});

test('exposes accessible interaction hooks', () => {
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /aria-label="[^"]+preview[^"]*"/i);
  assert.match(html, /prefers-reduced-motion/);
});
```

- [ ] **Step 2: Jalankan test untuk memastikan kontrak baru benar-benar gagal pada UI lama**

Run: `node --test test/ui-contract.test.js`

Expected: FAIL pada test `exposes studio grid landmarks` dan/atau `exposes accessible interaction hooks`; test `preserves runtime DOM IDs` harus PASS.

- [ ] **Step 3: Jalankan pemeriksaan sintaks test**

Run: `node --check test/ui-contract.test.js`

Expected: exit code 0.

- [ ] **Step 4: Checkpoint Git bila tersedia**

Run: `git status --short`

Expected in this checkout: Git melaporkan bahwa direktori bukan repository. Jangan membuat commit palsu; lanjutkan ke Task 2.

### Task 2: Bangun fondasi visual dan grid responsive

**Files:**
- Modify: `index.html:24-181` — token CSS, surface, panel, button, grid, focus, dan reduced-motion rules.

**Interfaces:**
- Consumes: landmark attributes yang akan ditambahkan pada Task 3–5.
- Produces: CSS classes `.app-shell`, `.app-grid`, `.app-panel`, `.app-panel__header`, `.action-button`, `.action-button--primary`, `.action-button--quiet`, `.ui-muted`, dan grid areas `import`, `preview`, `settings`.

- [ ] **Step 1: Tambahkan token dan base surface tanpa mengubah logic JavaScript**

Tambahkan di awal `<style>`:

```css
:root {
  --bg: #0b0f14;
  --surface: #121923;
  --surface-raised: #182230;
  --border: #263342;
  --text: #f4f7fb;
  --muted: #9aa7b6;
  --accent: #7c83ff;
  --export: #f2b84b;
  --danger: #ef6b73;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
}

body {
  background: var(--bg);
  color: var(--text);
}

.app-panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
}

.action-button {
  min-height: 42px;
  border: 1px solid var(--border);
  border-radius: 10px;
  transition: transform 160ms var(--ease-out), background-color 160ms ease,
    border-color 160ms ease, color 160ms ease;
}

.action-button:active { transform: scale(0.97); }
.action-button:focus-visible,
button:focus-visible,
input:focus-visible,
summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
```

Remove the broad `.mockup-frame { transition: all ... }` rule and replace it with explicit `width`, `height`, and `border-radius` transitions only where the preview ratio changes.

- [ ] **Step 2: Tambahkan grid areas untuk desktop dan mobile**

```css
.app-grid {
  display: grid;
  grid-template-areas:
    "import preview"
    "settings preview";
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 24px;
  align-items: start;
}

[data-area="import"] { grid-area: import; }
[data-area="preview"] { grid-area: preview; }
[data-area="settings"] { grid-area: settings; }

@media (min-width: 1024px) {
  [data-area="preview"] { position: sticky; top: 80px; }
}

@media (max-width: 1023px) {
  .app-grid {
    grid-template-areas: "import" "preview" "settings";
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  [data-area="preview"] { position: static; }
}
```

- [ ] **Step 3: Jalankan syntax and contract checks**

Run: `node --check app.js && node --test test/ui-contract.test.js`

Expected: `app.js` syntax passes; the contract test still fails only for landmarks not yet added by later tasks.

- [ ] **Step 4: Checkpoint Git bila tersedia**

Run: `git status --short`

Expected in this checkout: no Git metadata; continue without commit.

### Task 3: Rebuild header dan panel import

**Files:**
- Modify: `index.html:184-297` — header, top-level `<main>`, import/dropzone, status, and guide.

**Interfaces:**
- Consumes: `.app-grid` and grid-area rules from Task 2.
- Produces: `<main data-layout="studio" class="app-grid">`, `<section data-area="import">`, preserved import IDs, and inline status region with `aria-live="polite"`.

- [ ] **Step 1: Tambahkan landmark dan ubah header menjadi app bar**

Use this shell around the existing import content:

```html
<main data-layout="studio" class="app-grid max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
  <section data-area="import" class="app-panel p-5 sm:p-6 space-y-5">
    <div class="app-panel__header">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Step 1</p>
        <h2 class="mt-1 text-lg font-bold text-white">Import your timeline</h2>
        <p class="mt-1 text-sm text-slate-400">Load a Google Timeline JSON or Flighty CSV file.</p>
      </div>
      <span id="file-status-badge" role="status" aria-live="polite" class="status-chip">No file loaded</span>
    </div>
    <!-- existing #drop-zone, #file-input, #btn-browse-files, #btn-quick-sample remain here -->
  </section>
```

Do not duplicate `file-status-badge`; move the existing element into this header. Keep `btn-header-sample` in the header, but shorten its visible copy to `Load sample` while keeping its ID.

- [ ] **Step 2: Ubah guide menjadi compact help block**

Keep `how-to-export`, `toggle-guide-btn`, `guide-content`, and `guide-chevron`. Reduce the visual weight and place it after the dropzone. Keep the current Android/iOS instructions unchanged; only change wrapper spacing and typography.

- [ ] **Step 3: Jalankan contract test**

Run: `node --test test/ui-contract.test.js`

Expected: runtime ID test and `data-layout`/`data-area="import"` assertions pass; preview/settings landmark assertions remain the only failures.

- [ ] **Step 4: Checkpoint Git bila tersedia**

Run: `git status --short`

Expected in this checkout: no Git metadata; continue without commit.

### Task 4: Reorganize Journey, Video Format, dan Appearance

**Files:**
- Modify: `index.html:297-579` — settings column markup.

**Interfaces:**
- Consumes: preserved DOM IDs from existing settings controls.
- Produces: `<aside data-area="settings">` containing clear `Journey`, `Video format`, and `<details data-panel="appearance">` sections.

- [ ] **Step 1: Pisahkan settings dari panel import**

Create this wrapper after the preview section is moved into its own top-level grid child:

```html
<aside data-area="settings" class="space-y-4">
  <section data-panel="journey" class="app-panel p-5 space-y-4">
    <div class="app-panel__header">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Step 2</p>
        <h2 class="mt-1 text-base font-bold text-white">Shape the journey</h2>
      </div>
      <span id="route-summary-pill" class="status-chip status-chip--success">0 legs</span>
    </div>
    <!-- existing period/date controls and #journey-title-input -->
  </section>

  <section data-panel="format" class="app-panel p-5 space-y-4">
    <div class="app-panel__header">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Step 3</p>
        <h2 class="mt-1 text-base font-bold text-white">Set the video format</h2>
      </div>
    </div>
    <!-- existing .aspect-btn, .quality-btn, #duration-slider, #duration-val, #btn-duration-auto -->
  </section>

  <details data-panel="appearance" class="app-panel p-5">
    <summary class="cursor-pointer list-none text-sm font-bold text-white">Appearance</summary>
    <div class="mt-4 space-y-5"><!-- existing camera, map, vehicle, size, color controls --></div>
  </details>
</aside>
```

Move the existing controls into these wrappers; do not recreate their IDs. Set `open` on `details` only when the user needs an immediately visible appearance panel on wide screens; leave it closed by default on mobile using the markup default and CSS/JS only if browser behavior requires it.

- [ ] **Step 2: Normalize control copy and touch sizes**

Apply `action-button` or equivalent 42–44px minimum height to period, aspect, quality, camera, vehicle, and size controls. Keep their `data-*` values unchanged because `app.js` reads them. Replace misleading or overly decorative subtitles with one short explanatory line per group.

- [ ] **Step 3: Run the contract test and JavaScript syntax check**

Run: `node --check app.js && node --test test/ui-contract.test.js`

Expected: `data-area="settings"` passes, all runtime IDs pass, and no JavaScript syntax error appears.

- [ ] **Step 4: Checkpoint Git bila tersedia**

Run: `git status --short`

Expected in this checkout: no Git metadata; continue without commit.

### Task 5: Rebuild preview stage, playback, dan export controls

**Files:**
- Modify: `index.html:581-715` — preview column, map frame, playback bar, render progress.

**Interfaces:**
- Consumes: existing `renderFrame`, playback IDs, aspect ratio classes, and export handlers in `app.js`.
- Produces: `<section data-area="preview" aria-label="Video preview">`, preview-first hierarchy, preserved playback/export IDs, and clear rendering state.

- [ ] **Step 1: Move preview into the second top-level grid child**

Use this outer structure and retain the existing nested map/HUD markup:

```html
<section data-area="preview" aria-label="Video preview" class="space-y-3">
  <div class="app-panel p-3 sm:p-4">
    <div class="flex items-center justify-between gap-3 px-1 pb-3">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Live preview</p>
        <p class="text-sm text-slate-300">Click the preview to play or pause</p>
      </div>
      <span id="player-time-total" class="sr-only">00:18</span>
    </div>
    <!-- existing #phone-frame-box, #map-viewport, #empty-state-overlay, #hud-overlay -->
  </div>

  <div class="app-panel p-4 space-y-3">
    <!-- existing #timeline-seek-bar, #player-time-curr, #btn-restart, #btn-play-pause -->
    <div class="flex gap-2">
      <!-- #btn-play-pause is the main playback button -->
      <!-- #btn-export-mp4 is the export button -->
    </div>
    <!-- existing #export-status-box, #export-progress-fill, #export-percent, #btn-cancel-export -->
  </div>
</section>
```

Do not create a second `player-time-total`; move the existing element into the playback header or retain it in the existing time row. The example only describes placement.

- [ ] **Step 2: Reduce mockup decoration without changing aspect behavior**

Keep `mockup-916`, `mockup-11`, `mockup-169`, `dynamic-island`, and `ios-home-bar` because `app.js` toggles them. Remove decorative side-button pseudo-elements if they compete with the map. Make the frame size responsive with `max-width: 100%` and use explicit transitions for width/height/border-radius.

- [ ] **Step 3: Make export state explicit**

Use one amber primary button with a clear label such as `Export video`. Keep `btn-export-mp4` as the ID and keep the existing export behavior/output unchanged. The rendering box remains visible while rendering and exposes cancel as a destructive quiet action.

- [ ] **Step 4: Run the full contract and syntax checks**

Run: `node --check app.js && node --test test/ui-contract.test.js`

Expected: all contract tests PASS, including the preview landmark and accessible preview label.

- [ ] **Step 5: Checkpoint Git bila tersedia**

Run: `git status --short`

Expected in this checkout: no Git metadata; continue without commit.

### Task 6: Tambahkan status file inline dan keyboard preview

**Files:**
- Modify: `app.js:1330-1370` — `handleFile` and file status updates.
- Modify: `app.js:1630-1650` — preview event wiring.
- Modify: `index.html` — `#file-status-badge` and `#map-viewport` attributes/classes if not already added in Tasks 3 and 5.

**Interfaces:**
- Consumes: `#file-status-badge`, `#map-viewport`, `togglePlayPause`, and existing parser.
- Produces: inline file status with `data-tone` and keyboard activation for preview without changing playback state semantics.

- [ ] **Step 1: Add a focused status helper before changing `handleFile`**

```js
function setFileStatus(message, tone = 'neutral') {
  const badge = document.getElementById('file-status-badge');
  if (!badge) return;
  badge.textContent = message;
  badge.dataset.tone = tone;
}
```

- [ ] **Step 2: Replace invalid-file `alert` and add reader error status**

In the existing `handleFile(file)` flow:

```js
if (parsedSegs.length > 0) {
  allLoadedSegments = parsedSegs;
  applyPeriodFilter();
  setFileStatus(`${file.name} (${allLoadedSegments.length} legs)`, 'success');
} else {
  setFileStatus('File tidak berisi rute yang bisa digunakan.', 'error');
}
```

Add `reader.onerror = () => setFileStatus('File gagal dibaca. Coba pilih file lain.', 'error');` before `reader.readAsText(file);`. Keep parsing rules unchanged.

- [ ] **Step 3: Add keyboard parity to the clickable preview**

When wiring `mapViewport`, add `tabIndex = 0`, `role = 'button'`, and an accessible label in markup. Add:

```js
mapViewport.addEventListener('keydown', (event) => {
  if (isExporting) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    togglePlayPause(true);
  }
});
```

Do not add a second playback implementation; route keyboard activation through `togglePlayPause`.

- [ ] **Step 4: Run syntax and contract checks**

Run: `node --check app.js && node --test test/ui-contract.test.js`

Expected: exit code 0 and all tests pass.

- [ ] **Step 5: Checkpoint Git bila tersedia**

Run: `git status --short`

Expected in this checkout: no Git metadata; continue without commit.

### Task 7: Responsive and interaction verification

**Files:**
- Verify: `index.html`, `app.js`, `test/ui-contract.test.js`.

**Interfaces:**
- Consumes: the completed studio layout and unchanged runtime handlers.
- Produces: evidence that the redesign works at the target viewport sizes and keeps the full user flow intact.

- [ ] **Step 1: Run static checks**

Run:

```bash
node --check app.js
node --check test/ui-contract.test.js
node --test test/ui-contract.test.js
if rg -n '\\bconfetti\\b|canvas-confetti' app.js index.html; then exit 1; fi
```

Expected: syntax checks and all Node tests pass; the confetti search prints no matches.

- [ ] **Step 2: Open the app at 360px and verify mobile order**

Verify in a browser viewport width of 360px: import panel appears first, preview second, playback/export directly below preview, settings last, no horizontal overflow, and all controls have comfortable touch targets.

- [ ] **Step 3: Open the app at 768px and verify tablet wrapping**

Verify at 768px: the single-column layout remains readable, format/period controls wrap without clipping, preview width stays within the viewport, and accordion content does not overlap the preview.

- [ ] **Step 4: Open the app at 1280px and verify desktop split-view**

Verify at 1280px or wider: import and settings occupy the left grid area, preview/playback/export occupy the right sticky area, and scrolling settings does not hide the preview.

- [ ] **Step 5: Verify the full runtime flow**

Use the sample and a real file to check: load, filter, title, aspect ratio, quality, duration, camera, map style, vehicle, size, route color, play, pause, restart, seek, render, cancel, and final download. Confirm no color-particle effect appears after playback or render.

- [ ] **Step 6: Verify accessibility states**

Use keyboard Tab/Enter/Space and check visible focus rings, preview keyboard play/pause, inline file error, `aria-live` status updates, and reduced motion in a browser with `prefers-reduced-motion: reduce` enabled.

- [ ] **Step 7: Record the final workspace state**

Run: `git status --short`

Expected in this checkout: report changed files without attempting a commit because `.git` is absent.
