# Task 1 review package

Git diff package unavailable: checkout has no `.git`. The only task change is the new file below; production files were not changed.

## Changed files

### Create: `test/ui-contract.test.js`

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

test('exposes accessible interaction hooks', () => {
  const markers = [
    'aria-live="polite"',
    'preview',
    'prefers-reduced-motion'
  ];

  for (const marker of markers) {
    const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = marker === 'preview'
      ? `aria-label="[^"]*${escaped}[^"]*"`
      : escaped;
    assert.match(html, new RegExp(pattern, 'i'));
  }
});
```

## Implementer evidence

- `node --check test/ui-contract.test.js` — exit 0.
- `node --test test/ui-contract.test.js` — expected red: 1 passed, 2 failed because the current HTML lacks the future redesign landmarks.
