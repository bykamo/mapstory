# Task 3 Report: Rebuild Header and Import Panel

## Files

- Modified `index.html` only in the header/main/import markup region.
- Added this required report: `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-3-report.md`.
- Did not modify `app.js`, the contract test, settings markup, or preview markup.

## Implemented

- Reduced the app-bar height and changed the existing `#btn-header-sample` copy to `Load sample` without changing its ID or handler.
- Made `<main>` the studio grid with `data-layout="studio"` and `app-grid`, retaining the existing max-width and padding utilities.
- Moved the import flow into one top-level `<section data-area="import" class="app-panel p-5 sm:p-6 space-y-5">`.
- Moved the single existing `#file-status-badge` into the panel header and added `role="status" aria-live="polite"`.
- Kept the dropzone, file input, browse/sample buttons, and collapsible Android/iOS guide IDs and content. Reduced the guide wrapper spacing and typography.
- Did not add settings or preview markup landmarks; those remain Tasks 4 and 5 scope.

## Tests and Output

Baseline before the markup change:

```text
node --check app.js
exit 0

node --test test/ui-contract.test.js
pass 1
fail 2
missing data-layout="studio" and aria-live="polite"
```

Final required checks:

```text
$ node --check app.js
exit 0

$ node --test test/ui-contract.test.js
pass 2
fail 1
failing assertion: aria-label="[^\"]*preview[^\"]*"
```

The remaining contract failure is the preview accessibility assertion, which is owned by Task 5. The contract's runtime ID and studio-grid landmark tests pass. Its `aria-live="polite"` assertion is evaluated before the remaining preview assertion and no longer fails.

Additional Task 3 markup self-check:

```text
Task 3 markup self-check: PASS
```

This confirmed exactly one copy of each Task 3 runtime ID, the required main and import-section markup, the status live region, the new sample label, and no added preview/settings markup landmarks.

## Self-review

- Confirmed the header sample ID and existing `app.js` event wiring are unchanged.
- Confirmed `#file-status-badge` appears once and is in `.app-panel__header`, not the dropzone.
- Confirmed the guide keeps `#toggle-guide-btn`, `#guide-content`, and `#guide-chevron`, so the existing listener remains valid.
- Confirmed no `app.js` parsing/status logic changed and no duplicate IDs were introduced.

## Concerns

- `node --test test/ui-contract.test.js` remains red only for the preview `aria-label` requirement. Per the Task 3 brief, that work belongs to Task 5.
- No browser/manual interaction test was run; validation here is static markup plus the supplied Node contract test.
