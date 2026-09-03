# Task 6: Tambahkan status file inline dan keyboard preview

## Context

You are implementing Task 6 of the approved Studio Split-View Redesign in `/Users/user/Developer/Hikam/travel-timeline-pro`. Tasks 1–5 now provide the studio layout and all three contract tests pass. Read this brief first — it is your exact task requirements. Do not dispatch subagents. Work directly in this workspace.

## Files and scope

Modify `app.js` only in the existing `handleFile`/file-reader flow and preview event wiring. Modify `index.html` only for attributes/classes required by the same behavior. Do not change parsing rules, render algorithms, playback state semantics, export format, or DOM IDs.

## Requirements

1. Add this focused helper near `handleFile`:

```js
function setFileStatus(message, tone = 'neutral') {
  const badge = document.getElementById('file-status-badge');
  if (!badge) return;
  badge.textContent = message;
  badge.dataset.tone = tone;
}
```

2. In the existing `handleFile(file)` flow, keep JSON/CSV parsing exactly as-is. On successful parse, continue assigning `allLoadedSegments` and calling `applyPeriodFilter()`, then call:

```js
setFileStatus(`${file.name} (${allLoadedSegments.length} legs)`, 'success');
```

When no usable segments are found, replace the blocking `alert` with:

```js
setFileStatus('File tidak berisi rute yang bisa digunakan.', 'error');
```

Add before `reader.readAsText(file);`:

```js
reader.onerror = () => setFileStatus('File gagal dibaca. Coba pilih file lain.', 'error');
```

3. Add CSS in `index.html` for `#file-status-badge[data-tone="error"]`, `#file-status-badge[data-tone="success"]`, and the neutral default using existing design tokens. Keep the status region readable and do not use an alert replacement modal.

4. Give `#map-viewport` `tabindex="0"`, `role="button"`, and an `aria-label` containing `preview` in `index.html`.

5. In the existing `mapViewport` event wiring, keep the click handler and add keyboard parity through the same `togglePlayPause(true)` function:

```js
mapViewport.addEventListener('keydown', (event) => {
  if (isExporting) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    togglePlayPause(true);
  }
});
```

Do not create a second playback implementation. Preserve the existing click guards for export/buttons/inputs.

6. Keep the existing `file-status-badge` ID exactly once and do not change any other runtime ID.

## Verification

Run:

```bash
node --check app.js
node --test test/ui-contract.test.js
```

Expected: all 3 contract tests pass and JavaScript syntax is valid. Run a focused static assertion that `setFileStatus`, the two inline error messages, `reader.onerror`, `tabindex="0"`, and the keyboard event keys are present.

Write full report to `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-6-report.md` with files, tests, output, self-review, and concerns. Return only short status, test summary, report path, and concerns. Do not commit; no Git metadata exists.
