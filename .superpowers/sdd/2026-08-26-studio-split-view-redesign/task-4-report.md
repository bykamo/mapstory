# Task 4 Report: Journey, Video Format, and Appearance

## Files changed

- `index.html`
  - Replaced the old settings wrapper with one `aside[data-area="settings"]`.
  - Split controls into `section[data-panel="journey"]`, `section[data-panel="format"]`, and a closed native `details[data-panel="appearance"]`.
  - Added the required Journey and Video Format headings, compact route status chip styling, responsive panel-header styling, and a focused 42px minimum-height rule for primary option controls.
  - Moved the existing journey-title input into the Journey panel without changing its runtime ID.
- `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-4-report.md`
  - Added this implementation report.

No JavaScript, parser, preview, or dependency files were modified.

## Verification

### `node --check app.js`

- Exit code: `0`
- Output: none

### `node --test test/ui-contract.test.js`

- Exit code: `1`
- Results: 2 passed, 1 failed.
- Passed:
  - `preserves runtime DOM IDs`
  - `exposes studio grid landmarks`
- Expected remaining failure:
  - `exposes accessible interaction hooks`
  - Missing preview `aria-label` matching `/aria-label="[^"]*preview[^"]*"/i`.
  - This is intentionally deferred to Task 5, as specified in the Task 4 brief.

## Self-review

- Confirmed the required 17 runtime IDs are each present exactly once:
  `route-summary-pill`, `period-summary-text`, `btn-period-all`, `btn-period-2025`, `btn-period-custom`, `custom-date-inputs`, `input-start-date`, `input-end-date`, `journey-title-input`, `duration-slider`, `duration-val`, `btn-duration-auto`, `current-style-label`, `current-vehicle-display`, `current-size-display`, `route-color-val`, and `custom-color-picker`.
- Confirmed exactly one top-level settings aside and exactly one of each required Journey, Format, and Appearance panel marker.
- Confirmed all existing control data values remain present:
  - `data-cam`: 3 values
  - `data-style`: 5 values
  - `data-model` and `data-name`: 6 values each
  - `data-size` and `data-label`: 4 values each
  - `data-color`: 5 values
- Confirmed Appearance has no `open` attribute, so it is closed by default.
- Confirmed the requested `.app-panel__header` mobile stacking rule is in the existing style block.

## Concerns

- The only UI-contract failure is the explicitly deferred preview `aria-label` work for Task 5.
- No browser/live interaction check was run; this task is a static markup/CSS reorganization and the prescribed checks were run.

## Fix round 1: 42px touch targets

### Change

- Added a focused settings-panel rule covering every `button`, `input`, and `summary` with `min-height: 42px`.
- Added a settings-scoped `input[type="range"] { height: 42px; }` override after the global 6px range-track rule. This covers `#duration-slider` without changing the global track styling.
- The existing option selectors and all runtime IDs/data values remain unchanged.

### Commands and output

```text
$ node --check app.js
[exit 0; no output]

$ node --test test/ui-contract.test.js
✔ preserves runtime DOM IDs
✔ exposes studio grid landmarks
✖ exposes accessible interaction hooks
ℹ tests 3
ℹ pass 2
ℹ fail 1
```

The one remaining contract failure is unchanged and expected for Task 5: the preview is missing an `aria-label` containing `preview`.

### Additional regression check

```text
$ node -e '<settings touch-target CSS assertion>'
settings touch-target CSS regression check passed
[exit 0]
```

The assertion verifies the settings-scoped rule covers `button`, `input`, and `summary`, and that the scoped range-input rule sets `height: 42px`.
