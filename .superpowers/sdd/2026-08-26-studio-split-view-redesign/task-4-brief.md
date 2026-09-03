# Task 4: Reorganize Journey, Video Format, dan Appearance

## Context

You are implementing Task 4 of the approved Studio Split-View Redesign in `/Users/user/Developer/Hikam/travel-timeline-pro`. Tasks 1–3 added the contract test, CSS/grid foundation, and top-level import panel. Read this brief first — it is your exact task requirements. Do not dispatch subagents. Work directly in this workspace.

## Files and scope

Modify only `index.html`. Reorganize the existing settings controls; do not modify `app.js`, parser behavior, preview internals, or any `data-*` values consumed by JavaScript.

## Requirements

1. Replace the old settings wrapper with one top-level sibling:

```html
<aside data-area="settings" class="space-y-4">
  <section data-panel="journey" class="app-panel p-5 space-y-4">...</section>
  <section data-panel="format" class="app-panel p-5 space-y-4">...</section>
  <details data-panel="appearance" class="app-panel p-5">...</details>
</aside>
```

2. Journey section must contain, exactly once: `route-summary-pill`, `period-summary-text`, `btn-period-all`, `btn-period-2025`, `btn-period-custom`, `custom-date-inputs`, `input-start-date`, `input-end-date`, and `journey-title-input`. Use this header:

```html
<div class="app-panel__header">
  <div>
    <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Step 2</p>
    <h2 class="mt-1 text-base font-bold text-white">Shape the journey</h2>
  </div>
  <span id="route-summary-pill" class="status-chip status-chip--success">...</span>
</div>
```

Keep the existing route summary text/state compatible with `app.js` updates.

3. Video format section must contain, exactly once: all `.aspect-btn`, all `.quality-btn`, `duration-slider`, `duration-val`, and `btn-duration-auto`. Use a `Step 3` heading `Set the video format`.

4. Appearance must be a native `<details data-panel="appearance" class="app-panel p-5">` with a `summary` titled `Appearance`, closed by default in markup. Inside its content, keep exactly once all `.camera-mode-btn`, `.style-option`, `.vehicle-model-btn`, `.vehicle-size-btn`, `.color-btn`, and `custom-color-picker`. Preserve every `data-cam`, `data-style`, `data-model`, `data-name`, `data-size`, `data-label`, and `data-color` value because `app.js` reads them.

5. Do not duplicate or remove any runtime ID. Confirm this list remains exactly once each: `route-summary-pill`, `period-summary-text`, `btn-period-all`, `btn-period-2025`, `btn-period-custom`, `custom-date-inputs`, `input-start-date`, `input-end-date`, `journey-title-input`, `duration-slider`, `duration-val`, `btn-duration-auto`, `current-style-label`, `current-vehicle-display`, `current-size-display`, `route-color-val`, `custom-color-picker`.

6. Resolve the deferred panel-header styling note by adding this small CSS rule to the existing `<style>` block; do not add a new dependency:

```css
.app-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

@media (max-width: 640px) {
  .app-panel__header { flex-direction: column; }
}
```

Add a compact `.status-chip` rule only if needed for the new summary badge; do not create a component framework.

7. Normalize primary option controls to at least 42px high via the existing `.action-button` class or a focused CSS selector. Keep visible copy concise and remove decorative subtitles only when they do not explain the option.

## Verification

Run:

```bash
node --check app.js
node --test test/ui-contract.test.js
```

Expected: runtime IDs, studio/import/settings landmarks, `aria-live`, and reduced-motion assertions pass. The only remaining contract failure should be the preview `aria-label` until Task 5.

Write full report to `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-4-report.md` with files, tests, output, self-review, and concerns. Return only short status, test summary, report path, and concerns. Do not commit; no Git metadata exists.
