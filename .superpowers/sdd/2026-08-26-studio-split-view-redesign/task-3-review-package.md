# Task 3 review package

Git diff package unavailable: checkout has no `.git`. Task 3 modified only `index.html` header/import markup. Relevant current source is `index.html:260-390`; the implementer report contains the baseline/final test evidence.

## Changed behavior and markup

- Header remains sticky and uses `h-14` instead of `h-16`.
- `#btn-header-sample` remains present and now displays `Load sample`.
- `<main data-layout="studio" class="app-grid ...">` is present at `index.html:292`.
- A single `<section data-area="import" class="app-panel p-5 sm:p-6 space-y-5">` is present at `index.html:294`.
- The panel heading includes `Step 1`, `Import your timeline`, and a single `#file-status-badge` with `role="status" aria-live="polite"`.
- Existing `#drop-zone`, `#file-input`, `#btn-browse-files`, `#btn-quick-sample`, `#how-to-export`, `#toggle-guide-btn`, `#guide-content`, and `#guide-chevron` remain in the import section.
- No `data-area="preview"` or `data-area="settings"` markup was added by this task.
- The original Android/iOS guide content remains, with smaller wrapper spacing.

## Implementer evidence

- `node --check app.js` — exit 0.
- `node --test test/ui-contract.test.js` — intermediate red: 2 pass, 1 expected failure for the future preview `aria-label`.
- Static self-check reported no duplicate Task 3 IDs.
