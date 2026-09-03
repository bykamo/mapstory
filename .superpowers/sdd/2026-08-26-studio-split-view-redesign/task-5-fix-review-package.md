# Task 5 fix round 1 review package

Git diff package unavailable: checkout has no `.git`. This package covers the prior Task 5 review findings and the fix only.

## Findings under verification

- Important: `mockup-169` could lose its 16:9 aspect at 1024–1069px when `max-width` reduced width but fixed height remained.
- Minor: implementer evidence incorrectly counted 33 IDs; the listed contract IDs are 32.
- Minor: `transition-all` utilities remained in `index.html`.

## Fix evidence

- `index.html:235-249` adds final aspect rules:

```css
.mockup-916 { aspect-ratio: 9 / 16; height: auto; }
.mockup-11 { aspect-ratio: 1 / 1; height: auto; }
.mockup-169 { aspect-ratio: 16 / 9; height: auto; }
```

- All `transition-all` utilities in the dropzone, preview overlays, HUD, and progress fills were replaced with explicit transition properties. `rg -n 'transition-all' index.html` returns no matches.
- `task-5-report.md` now says the 32 listed IDs occur once.

## Fix report evidence

- `node --check app.js` — exit 0.
- `node --test test/ui-contract.test.js` — 3/3 passing.
- Focused aspect-ratio assertion passed for all three frame classes.
- `rg -n 'transition-all' index.html` — exit 1 with no matches, expected.
