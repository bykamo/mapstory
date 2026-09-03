# Task 5: Rebuild preview stage, playback, dan export controls

## Context

You are implementing Task 5 of the approved Studio Split-View Redesign in `/Users/user/Developer/Hikam/travel-timeline-pro`. Tasks 1–4 added the contract test, CSS/grid foundation, import section, and settings aside. Read this brief first — it is your exact task requirements. Do not dispatch subagents. Work directly in this workspace.

## Files and scope

Modify only `index.html` preview/playback/export markup and the existing preview CSS if needed for responsiveness. Do not modify `app.js` in this task. Do not change playback/export IDs, aspect classes, or handler behavior.

## Requirements

1. Make the preview a top-level sibling of import/settings with this wrapper:

```html
<section data-area="preview" aria-label="Video preview" class="space-y-3">
  <div class="app-panel p-3 sm:p-4">
    <!-- existing #phone-frame-box, #map-viewport, #empty-state-overlay, #hud-overlay -->
  </div>
  <div class="app-panel p-4 space-y-3">
    <!-- existing #timeline-seek-bar, #player-time-curr, #player-time-total, #btn-restart, #btn-play-pause -->
    <!-- existing #btn-export-mp4 and #export-status-box -->
  </div>
</section>
```

The wrapper must be the only element with `data-area="preview"`, and its accessible label must contain the lowercase word `preview` so the contract test passes.

2. Keep exactly once each of the preview/playback/export IDs: `phone-frame-box`, `dynamic-island`, `map-viewport`, `tap-feedback-overlay`, `tap-feedback-icon`, `ios-home-bar`, `hud-overlay`, `hud-transport-icon`, `hud-from-code`, `hud-to-code`, `hud-flight-name`, `hud-route-cities`, `hud-distance-live`, `hud-leg-counter`, `hud-date`, `empty-state-overlay`, `timeline-seek-bar`, `timeline-progress-fill`, `player-time-curr`, `player-time-total`, `btn-restart`, `btn-play-pause`, `play-icon`, `play-btn-text`, `btn-export-mp4`, `export-btn-label`, `export-status-box`, `export-status-title`, `export-percent`, `btn-cancel-export`, `export-progress-fill`, and `offscreen-video-canvas`.

3. Preserve `mockup-916`, `mockup-11`, `mockup-169`, `dynamic-island`, and `ios-home-bar`; `app.js` toggles these based on aspect ratio. Do not duplicate `player-time-total`. Keep the existing map/HUD internals and button IDs.

4. Make the preview frame responsive without changing aspect behavior. Add/keep `max-width: 100%` and `box-sizing: border-box` on `.mockup-frame`; at narrow widths, avoid horizontal overflow. Keep explicit width/height/border-radius transitions; do not reintroduce `transition: all`.

5. Make the action hierarchy clear: `btn-play-pause` is the secondary playback action, `btn-export-mp4` is the single amber primary export action, restart is quiet, and cancel remains destructive quiet. Keep the existing export label ID; visible text may become `Export video` but behavior/output must remain unchanged.

6. Keep rendering progress inline in the playback/export panel. Do not add a modal, new dependency, new export format, or completion celebration.

## Verification

Run:

```bash
node --check app.js
node --test test/ui-contract.test.js
```

Expected: all three contract tests pass, including `aria-label="Video preview"`; runtime IDs remain intact.

Write full report to `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-5-report.md` with files, tests, output, self-review, and concerns. Return only short status, test summary, report path, and concerns. Do not commit; no Git metadata exists.
