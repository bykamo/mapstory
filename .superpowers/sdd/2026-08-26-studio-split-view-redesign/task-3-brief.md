# Task 3: Rebuild header dan panel import

## Context

You are implementing Task 3 of the approved Studio Split-View Redesign in `/Users/user/Developer/Hikam/travel-timeline-pro`. Task 1 created a contract test and Task 2 added CSS/grid rules. Read this brief first — it is your exact task requirements. Do not dispatch subagents. Work directly in this workspace.

## Files and scope

Modify only `index.html` markup in the header/main/import region (roughly current lines 184–297). Do not modify `app.js`, parsing behavior, or settings/preview internals beyond moving the import block out of the old left wrapper.

## Requirements

1. Change the top app bar into a compact app bar. Keep the existing brand and `btn-header-sample` ID. Change only the visible button copy from `Sample (39 Flights)` to `Load sample`; keep the click behavior unchanged.
2. Make `<main>` carry `data-layout="studio"` and class `app-grid`, while preserving the existing max-width/padding utilities.
3. Make the import content a single top-level section:

```html
<section data-area="import" class="app-panel p-5 sm:p-6 space-y-5">
  <div class="app-panel__header">
    <div>
      <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Step 1</p>
      <h2 class="mt-1 text-lg font-bold text-white">Import your timeline</h2>
      <p class="mt-1 text-sm text-slate-400">Load a Google Timeline JSON or Flighty CSV file.</p>
    </div>
    <!-- exactly one existing #file-status-badge goes here -->
  </div>
  <!-- existing dropzone and guide content -->
</section>
```

4. Keep exactly one each of these IDs and keep their existing behavior/content: `drop-zone`, `file-input`, `btn-browse-files`, `btn-quick-sample`, `file-status-badge`, `how-to-export`, `toggle-guide-btn`, `guide-content`, `guide-chevron`.
5. Move the existing `file-status-badge` into the panel header and remove its old duplicate location inside the dropzone. Give it `role="status" aria-live="polite"`; do not change the `app.js` status update logic in this task.
6. Keep the existing Android/iOS guide text but reduce wrapper spacing/typography to fit the new compact panel. The guide must remain collapsible through the existing IDs and event listener.
7. Do not add a second settings or preview landmark in this task; Tasks 4 and 5 own those wrappers. Preserve the existing settings/preview content so later tasks can move it.

## Verification

Run:

```bash
node --check app.js
node --test test/ui-contract.test.js
```

Expected: runtime ID test, `data-layout="studio"`, `data-area="import"`, and `aria-live="polite"` assertions pass. Preview/settings landmark and reduced-motion/accessibility test items may remain red until Tasks 4–5 and CSS are fully wired; `prefers-reduced-motion` should already pass from Task 2.

Write full report to `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-3-report.md` with files, tests, output, self-review, and concerns. Return only short status, test summary, report path, and concerns. Do not commit; no Git metadata exists.
