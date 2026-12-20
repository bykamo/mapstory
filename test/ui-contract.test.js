const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');

const runtimeIds = [
  'btn-browse-files', 'btn-cancel-export', 'btn-duration-auto',
  'btn-export-mp4', 'btn-period-all',
  'btn-period-custom', 'btn-play-pause',
  'btn-restart', 'current-size-display', 'current-style-label',
  'current-vehicle-display', 'custom-color-picker', 'custom-date-inputs',
  'custom-vehicle-color-picker',
  'drop-zone', 'duration-slider', 'duration-val', 'dynamic-island',
  'empty-state-overlay', 'export-percent', 'export-progress-fill',
  'export-status-box', 'file-input', 'file-status-badge', 'guide-chevron',
  'header-guide-link',
  'guide-content', 'hud-date', 'hud-distance-live', 'hud-from-city',
  'hud-from-code', 'hud-leg-counter', 'hud-overlay', 'hud-progress-dot',
  'hud-progress-fill', 'hud-to-city', 'hud-to-code', 'input-end-date', 'input-start-date',
  'ios-home-bar', 'island-pulse-dot', 'island-status-text',
  'journey-title-input', 'map-viewport', 'offscreen-video-canvas',
  'period-summary-text', 'phone-frame-box', 'play-btn-text', 'play-icon',
  'player-time-curr', 'player-time-total', 'route-color-val',
  'route-summary-pill', 'tap-feedback-icon', 'tap-feedback-overlay',
  'timeline-progress-fill', 'timeline-seek-bar', 'toggle-guide-btn',
  'vehicle-color-val'
];

test('preserves runtime DOM IDs', () => {
  for (const id of runtimeIds) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(html, new RegExp(`\\bid=["']${escaped}["']`));
  }
});

test('exposes studio grid landmarks', () => {
  for (const marker of [
    'data-layout="studio"',
    'data-area="import"',
    'data-area="preview"',
    'data-area="settings"'
  ]) {
    const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(html, new RegExp(escaped));
  }
});

test('uses the Indonesian Atlas Pagi studio shell', () => {
  assert.match(html, /<html lang="id">/);
  assert.match(html, /<title>MapStory/);
  assert.match(html, /--atlas-canvas:\s*#f7f0e6/);
  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="favicon\.svg"/);
  assert.match(html, /<link rel="apple-touch-icon" href="assets\/brand-icon\.svg"/);
  assert.match(html, /<img src="assets\/brand-icon\.svg" alt="Logo MapStory"/);
  assert.match(html, />MapStory</);
  assert.match(html, />Impor data perjalanan</);
  assert.match(html, />Tampilan lanjutan</);
  assert.doesNotMatch(html, /<footer\b/);
  assert.doesNotMatch(html, /Aplikasi privat di perangkat Anda/);
});

test('requires an uploaded Google Maps Timeline file before generating a journey', () => {
  assert.doesNotMatch(html, /Muat contoh|Gunakan contoh|Contoh dimuat/i);
  assert.doesNotMatch(app, /KAM_SAMPLE_CSV|loadKamSampleData|btn-header-sample|btn-quick-sample|AIRPORT_DATABASE/);
  assert.match(html, /Unggah file Timeline Google Maps Anda/);
  assert.match(html, /Pilih file Timeline/);
  assert.match(html, /Belum ada data untuk ditampilkan/);
  assert.match(html, /Unggah file Timeline untuk membuat pratinjau perjalanan\./);
  assert.match(html, /Unggah ekspor Timeline Google Maps Anda untuk membuat animasi perjalanan pribadi\./);
  assert.match(html, /id="file-input"[^>]*accept="\.json,application\/json"/);
  assert.doesNotMatch(app, /typeof input === 'string'/);
  assert.match(app, /Pilih file Timeline Google Maps berformat JSON\./);
  assert.match(app, /File Timeline tidak berisi perjalanan yang bisa digunakan\./);
  assert.match(app, /const parsed = JSON\.parse\(content\);/);
  assert.match(app, /autoPlayAfterImport = true/);
  assert.match(app, /function startPlaybackWhenMapReady\(\)/);
  assert.match(app, /startGeneratedJourneyAnimation\(\);/);
  assert.match(app, /function parseCoordinate\(loc\)/);
  assert.match(app, /function deriveLocationCode\(location, fallbackCode\)/);
  assert.match(app, /fromCode: deriveLocationCode\(startLoc, 'ASAL'\)/);
  assert.match(app, /toCode: deriveLocationCode\(endLoc, 'TUJU'\)/);
  assert.doesNotMatch(app, /(?:fromCode|toCode):\s*'LOC'/);
  assert.match(app, /skippedCount/);
  assert.match(html, /\bBelum ada rute\b/);
});

test('exposes accessible interaction hooks', () => {
  const markers = [
    'aria-live="polite"',
    'pratinjau',
    'prefers-reduced-motion'
  ];

  for (const marker of markers) {
    const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = marker === 'pratinjau'
      ? `aria-label="[^"]*${escaped}[^"]*"`
      : escaped;
    assert.match(html, new RegExp(pattern, 'i'));
  }
});

test('keeps the studio interaction contract usable on mobile', () => {
  for (const id of runtimeIds) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = html.match(new RegExp(`\\bid=["']${escaped}["']`, 'g')) || [];
    assert.equal(matches.length, 1, `${id} must occur exactly once`);
  }

  assert.match(html, /aria-controls="guide-content"/);
  assert.doesNotMatch(html, /id="header-guide-link"[^>]*hover:bg-slate-800\/80/);
  assert.match(app, /headerGuideLink\.addEventListener\('click', \(\) => \{[\s\S]*setGuideExpanded\(true\)/);
  assert.match(app, /insertBefore\(previewArea, settingsArea\)/);
  assert.match(html, /id="timeline-seek-bar"[^>]*tabindex="0"/);
  assert.match(html, /id="timeline-seek-bar"[^>]*role="slider"/);
  assert.match(html, /\.app-panel button[\s\S]*min-height: 42px/);
  assert.match(html, /#timeline-seek-bar::before/);
  assert.match(html, /id="btn-duration-auto"[^>]*aria-pressed="true"/);
  assert.match(html, /class="duration-slider-track"/);
  assert.match(html, /class="duration-range-labels"/);
  assert.match(app, /btnDurationAuto\.setAttribute\('aria-pressed', 'false'\)/);
  assert.match(app, /btnDurationAuto\.setAttribute\('aria-pressed', 'true'\)/);
  assert.match(app, /function updateDurationSliderPresentation\(value\)/);
  assert.match(app, /--duration-progress/);
  assert.match(app, /function clearColorButtonSelection\(\)/);
  assert.match(app, /customColorPicker[\s\S]*clearColorButtonSelection\(\)/);
  assert.match(app, /requestAnimationFrame\(\(\) => map\.resize\(\)\)/);
  assert.doesNotMatch(app, /setTimeout\(\(\) => map\.resize\(\), 360\)/);
  assert.doesNotMatch(html, /<header[^>]*backdrop-blur/);
  assert.doesNotMatch(html, /transition:\s*width 0\.35s/);
  assert.doesNotMatch(html, /hover:scale-(?:105|110)/);
});

test('defaults to Voyager Atlas and describes the real export format', () => {
  assert.match(app, /let currentStyle = 'voyager'/);
  assert.match(html, /data-style="voyager"[^>]*style-option active/);
  assert.match(html, />Voyager Atlas<\/p>/);
  assert.match(html, /id="btn-export-mp4"/);
  assert.match(html, />Ekspor<\/span>/);
  assert.match(html, />Putar<\/span>/);
  assert.doesNotMatch(html, />Putar pratinjau<\/span>/);
  assert.doesNotMatch(html, />Ekspor video WebM<\/span>/);
  assert.doesNotMatch(html, /id="btn-period-2025"/);
  assert.doesNotMatch(html, />Export MP4<\/span>/);
  assert.doesNotMatch(html, /data-style="dark-matter"/);
});

test('filters a selected period once', () => {
  const block = app.match(/function setPeriodActive[\s\S]*?const inputStartDate/);
  assert.ok(block, 'setPeriodActive block must exist');
  assert.equal((block[0].match(/applyPeriodFilter\(\);/g) || []).length, 1);
});

test('reads a selected map label without layout-dependent innerText', () => {
  assert.match(app, /currentStyleLabel\.textContent = btn\.querySelector\('\.font-bold'\)\.textContent\.trim\(\)/);
  assert.doesNotMatch(app, /current-style-label'\)\.innerText/);
});

test('serializes rapid map-style changes so the final choice wins', () => {
  const block = app.match(/function applyCurrentMapStyle\(\)[\s\S]*?\n}/);
  assert.ok(block, 'applyCurrentMapStyle block must exist');
  assert.match(app, /let mapStyleChangePending = false/);
  assert.match(block[0], /if \(!map \|\| mapStyleChangePending\) return;/);
  assert.match(block[0], /map\.on\('styledata'/);
  assert.match(block[0], /map\.off\('styledata'/);
  assert.match(block[0], /if \(requestedStyle !== currentStyle\) applyCurrentMapStyle\(\);/);
  assert.ok(
    block[0].indexOf("map.on('styledata'") < block[0].indexOf('map.setStyle('),
    'styledata listener must be registered before setStyle'
  );
});

test('keeps route sources intact across map styles and coordinate transitions', () => {
  assert.match(app, /map\.once\('style\.load'/);
  assert.match(app, /let lastRenderedCompletedArcCount = -1/);
  assert.match(app, /function updateCompletedRouteSource\(point\)/);
  assert.match(app, /completedArcCount !== lastRenderedCompletedArcCount/);
  assert.match(app, /const activeBridgeCoords = \[transitFrom\]/);
  assert.match(app, /activeArcCoords: \[\.\.\.activeBridgeCoords\]/);
});

test('uses one OpenFreeMap OpenMapTiles-schema basemap for every map theme', () => {
  assert.doesNotMatch(html, /pmtiles/);
  assert.doesNotMatch(app, /pmtiles/);
  assert.match(app, /const BASEMAP_TILEJSON_URL = 'https:\/\/tiles\.openfreemap\.org\/planet'/);
  assert.match(app, /const BASEMAP_SOURCE_ID = 'openmaptiles'/);
  assert.match(app, /OpenFreeMap/);
  assert.doesNotMatch(html, /@protomaps\/basemaps/);
  assert.match(app, /function createBasemapStyle\(styleKey\)/);
  assert.match(app, /type: 'vector'/);
  assert.match(app, /url: BASEMAP_TILEJSON_URL/);
  assert.match(app, /glyphs: 'https:\/\/tiles\.openfreemap\.org\/fonts\//);

  // OpenFreeMap serves the OpenMapTiles schema. Every visible map theme must
  // therefore target OpenMapTiles source-layer names, not the incompatible
  // Protomaps schema (earth/roads/places/buildings).
  for (const sourceLayer of [
    'water', 'landcover', 'landuse', 'park', 'transportation',
    'building', 'boundary', 'place'
  ]) {
    assert.match(app, new RegExp(`['"]source-layer['"]:\\s*['"]${sourceLayer}['"]`));
  }
  assert.doesNotMatch(app, /basemaps\.layers\(/);
  assert.doesNotMatch(app, /source-layer['"]?:\s*['"](?:earth|roads|places|buildings)['"]/);
  assert.doesNotMatch(app, /server\.arcgisonline\.com/);
  assert.doesNotMatch(app, /basemaps\.cartocdn\.com/);
});

test('replays from the beginning when preview playback has ended', () => {
  const block = app.match(/function togglePlayPause\(showFeedback = false\)[\s\S]*?\n}\n\nfunction showTapFeedback/);
  assert.ok(block, 'togglePlayPause block must exist');
  assert.match(block[0], /if \(currentProgress >= 1\) \{/);
  assert.match(block[0], /currentProgress = 0\.0;/);
  assert.match(block[0], /const started = startPlayback\(\);/);
  assert.match(block[0], /if \(started && showFeedback\) showTapFeedback\('play'\);/);
});

test('starts preview playback without depending on transient tile loading', () => {
  assert.match(app, /let mapInitialized = false/);
  assert.match(app, /function initializeMapRuntime\(\)/);
  assert.match(app, /mapInitialized = true/);
  assert.match(app, /map\.once\('style\.load', initializeMapRuntime\)/);
  assert.match(app, /map\.once\('load', initializeMapRuntime\)/);
  assert.match(app, /map\.once\('style\.load', startPlaybackWhenMapReady\)/);
  assert.match(app, /function isMapReadyForPlayback\(\)/);
  assert.match(app, /return Boolean\(map && mapInitialized && !mapStyleChangePending\)/);
  assert.match(app, /function startPlayback\(\)[\s\S]*!isMapReadyForPlayback\(\)/);
  assert.match(app, /animationReqId = requestAnimationFrame\(animationTick\);[\s\S]*return true;/);
  assert.match(app, /function updateCityPointsSource\(\) \{\s*if \(!map\) return;/);
  assert.doesNotMatch(app, /function startPlayback\(\)[\s\S]{0,180}!map\?\.loaded\(\)/);
  assert.doesNotMatch(app, /function startGeneratedJourneyAnimation\(\)[\s\S]{0,180}!map\?\.loaded\(\)/);
});

test('keeps MapLibre frames available for deterministic video export', () => {
  assert.match(app, /preserveDrawingBuffer: true/);
  assert.match(app, /canvasContextAttributes:\s*\{\s*preserveDrawingBuffer: true/);
  assert.match(app, /async function copyRenderedMapFrame/);
  assert.match(app, /await createImageBitmap\(mapCanvas\)/);
  assert.match(app, /await copyRenderedMapFrame\(/);
  assert.match(app, /if \(!totalPts \|\| !map \|\| mapStyleChangePending\) return/);
  assert.match(app, /currentCamPos\.lng = lerp\(currentCamPos\.lng, targetCenter\[0\], 0\.20\)/);
  assert.match(app, /currentCamPos = \{ lng: firstPoint\.lng, lat: firstPoint\.lat \}/);
  assert.match(app, /const recordingStopped = new Promise/);
  assert.match(app, /await recordingStopped;/);
  assert.match(app, /videoTrack\?\.requestFrame/);
  assert.match(app, /const frameIntervalMs = 1000 \/ 30/);
  assert.match(app, /function downloadPreparedVideo\(button\)/);
  assert.match(app, /exportButton\.dataset\.downloadUrl = url/);
  assert.match(app, /if \(button\.dataset\.downloadUrl\) \{[\s\S]*downloadPreparedVideo\(button\);[\s\S]*return;/);
  assert.doesNotMatch(app, /mediaRecorder\.stop\(\);\s*mediaRecorder\.onstop\s*=/);
});

test('prefers MP4 export with WebM fallback for Safari compatibility', () => {
  assert.match(app, /function pickExportFormat\(\)/);
  assert.match(app, /video\/mp4;codecs=avc1/);
  assert.match(app, /video\/webm;codecs=vp9/);
  assert.match(app, /\.\$\{exportFormat\.extension\}/);
  assert.doesNotMatch(app, /options = \{ mimeType: 'video\/webm' \}/);
});
