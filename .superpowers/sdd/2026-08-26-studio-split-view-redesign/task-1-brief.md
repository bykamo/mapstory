# Task 1: Tambahkan smoke test kontrak UI sebelum markup berubah

## Context

You are implementing the first task of the approved Studio Split-View Redesign plan in `/Users/user/Developer/Hikam/travel-timeline-pro`.

Read this brief first — it is your requirements, with the exact values to use verbatim. Do not dispatch subagents. Work directly in this workspace. Do not change production files for this task.

## Goal

Create `test/ui-contract.test.js` using only Node built-ins. It must define three tests:

1. `preserves runtime DOM IDs` checks every ID in the exact list below exists in root `index.html`.
2. `exposes studio grid landmarks` checks `data-layout="studio"`, `data-area="import"`, `data-area="preview"`, and `data-area="settings"`.
3. `exposes accessible interaction hooks` checks `aria-live="polite"`, an `aria-label` containing `preview`, and `prefers-reduced-motion`.

Use CommonJS (`require`) because this checkout has no package module configuration:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
```

The runtime ID list is:

```js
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
```

Use `assert.match` and escape landmark strings before creating a `RegExp`:

```js
const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
```

## Expected test state

Run `node --check test/ui-contract.test.js`: exit code 0.

Run `node --test test/ui-contract.test.js`: the runtime ID test passes; the landmark/accessibility tests fail because the redesign has not yet added those markers. This expected red state must be reported.

## Report

Write the full implementation report to `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-1-report.md`. Include files changed, exact commands, exit codes/results, and concerns. Return only a short status, test summary, and report path to the controller.
