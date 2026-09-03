# SDD ledger — plan: docs/superpowers/plans/2026-08-26-studio-split-view-redesign.md

## Setup

- Spec: `docs/superpowers/specs/2026-08-26-studio-split-view-redesign-design.md` is present and approved.
- Plan: `docs/superpowers/plans/2026-08-26-studio-split-view-redesign.md` is present and approved.
- Git/worktree: unavailable because this checkout has no `.git`; no commits, review-package ranges, or worktree isolation can be created.
- Execution ruling: use the current workspace, preserve unrelated files, run static checks and browser checks where possible, and record review evidence in this ledger.

## Preflight scan

| Scope | Producer / consumer | Finding | Ruling |
| --- | --- | --- | --- |
| Task 1 ↔ Task 2 | Contract test markers ↔ CSS grid landmarks | Task 1 intentionally fails until later markup tasks add the landmarks; Task 2 supplies CSS but not all markup. | Proceed in sequence; the expected intermediate failure is part of the red-green cycle. |
| Task 1 ↔ Task 3 | Contract test runtime IDs/`import` marker ↔ import markup | Task 3 moves existing IDs and adds the import landmark. | IDs are preserved; no duplicate `file-status-badge`. |
| Task 1 ↔ Task 4 | Contract test runtime IDs/`settings` marker ↔ settings markup | Task 4 moves existing settings controls and adds the settings landmark. | Keep every selector ID and every `data-*` value read by `app.js`. |
| Task 1 ↔ Task 5 | Contract test runtime IDs/`preview` marker ↔ preview markup | Task 5 moves preview/playback controls and adds the preview landmark. | Keep one instance of every runtime ID, especially `player-time-total`. |
| Task 2 ↔ Task 3 | CSS grid areas ↔ top-level `<main>` and import section | CSS expects `data-layout="studio"` and `data-area="import"` that Task 3 adds. | Add the attributes exactly as specified. |
| Task 2 ↔ Task 4 | CSS settings grid area ↔ settings wrapper | CSS expects `data-area="settings"`; Task 4 owns the wrapper. | Use one settings wrapper containing Journey, Format, and Appearance. |
| Task 2 ↔ Task 5 | CSS preview grid/sticky area ↔ preview wrapper | CSS expects `data-area="preview"`; Task 5 owns the wrapper. | Preview remains sticky only at desktop breakpoint. |
| Task 3 ↔ Task 4 | Main child ordering ↔ moved controls | Import must remain a top-level grid child, while Journey/Format/Appearance move to the settings child. | Do not leave a second settings card inside import. |
| Task 3 ↔ Task 5 | Main grid children ↔ mobile order | Import, preview, and settings must be sibling grid children to achieve mobile order. | Use grid areas rather than CSS ordering of nested legacy columns. |
| Task 4 ↔ Task 5 | Settings IDs ↔ preview aspect frame | Aspect buttons remain in settings and continue toggling the preview frame by existing IDs/classes. | Preserve `mockup-916`, `mockup-11`, `mockup-169` and all aspect `data-*` values. |
| Task 5 ↔ Task 6 | `map-viewport` markup ↔ keyboard handler | Task 6 adds keyboard parity to the same click handler used by Task 5. | Route both input types through `togglePlayPause(true)`. |
| Task 6 ↔ Task 7 | Inline status/accessibility ↔ final checks | Task 7 verifies `aria-live`, syntax, keyboard flow, and full playback/export behavior. | No production completion claim until the final checks are run. |
| Task 1 | Test file reads root `index.html` and uses built-in Node modules. | The original plan used ESM despite no package module configuration. | Ruling: use CommonJS `require` and `__dirname`; this was corrected in the plan. |
| Task 2 | CSS snippet defines tokens, panel/button rules, and grid. | `.app-shell` is named as a produced class but is not essential to layout behavior. | Ruling: add it only as a semantic wrapper class during markup work; do not create a separate abstraction. |
| Task 3 | Header/import task moves status and keeps guide IDs. | The current status badge is nested in the dropzone. | Ruling: move the single existing badge; never duplicate it. |
| Task 4 | Native appearance `<details>` coexists with existing custom guide toggle. | Existing JS only wires `toggle-guide-btn`; it does not require Appearance to use that handler. | Ruling: use native `<details>` for Appearance and leave guide wiring intact. |
| Task 5 | Preview example shows a time element near the header. | A literal copy would duplicate `player-time-total`. | Ruling: the example is placement guidance; retain exactly one existing time-total element. |
| Task 6 | Inline error replaces `alert` and adds keyboard input. | This changes feedback presentation but not parsing or playback state. | Ruling: allowed by the approved spec's status/error and accessibility requirements. |
| Task 7 | Browser verification is required but no browser tool/runtime is guaranteed. | Static checks can be run; visual/runtime checks may be unavailable. | Ruling: run all available checks and report any unperformed browser checks plainly. |

## Task checklist

- [x] Task 1: contract test — complete; reviewer PASS, no findings
- [x] Task 2: CSS/grid foundation — complete; reviewer PASS, browser visual check deferred to Task 7
- [x] Task 3: header/import — complete; reviewer PASS
- Task 3: minor (deferred): add `.app-panel__header` flex/alignment styling in a later CSS task; no behavior impact.
- [x] Task 4: Journey/Format/Appearance — complete; initial review fixed in round 1, re-review PASS
- Task 4: fix round 1/5 (1 addressed, 0 open — 42px touch targets; no new breakage).
- [x] Task 5: preview/playback/export — complete; initial review fixed in round 1, re-review PASS
- Task 5: fix round 1/5 (3 addressed, 0 open — aspect ratio, ID evidence count, explicit transitions; no new breakage).
- [x] Task 6: inline status/keyboard preview — complete; initial review fixed in round 1, re-review PASS
- Task 6: fix round 1/5 (2 addressed, 0 open — sample tone reset and key repeat guard; no new breakage).
- [x] Task 7: responsive and interaction verification — complete; reviewer APPROVE with low evidence caveat
- Task 7: minor (deferred): documented scan command has conservative escaping in the report; the effective source scan returned no matches and should be rerun with a simpler literal scan if needed.

## Final review and verification

- Final whole-branch review initially requested changes for mobile focus order, touch targets, ARIA state, malformed JSON handling, 360px color overflow, and motion safety.
- Those findings were implemented in `index.html`, `app.js`, and `test/ui-contract.test.js`.
- Scoped re-review APPROVE: all requested fixes were present; the only minor note was the stale 360ms map resize delay.
- Final minor fix: aspect changes now call `requestAnimationFrame(() => map.resize())` after the size-transition removal.
- Final static verification: `node --check app.js` passed; `node --check test/ui-contract.test.js` passed; `node --test test/ui-contract.test.js` passed 4/4; layout/accessibility marker check passed 11/11; prohibited-reference scans returned no matches.
- Browser executable/automation was unavailable, so responsive visual layout, MapLibre runtime, file import, playback, render/export, keyboard/screen-reader behavior, reduced-motion runtime, and completion visual confirmation remain unperformed.
