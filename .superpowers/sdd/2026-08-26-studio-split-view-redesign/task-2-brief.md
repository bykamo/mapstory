# Task 2: Bangun fondasi visual dan grid responsive

## Context

You are implementing Task 2 of the approved Studio Split-View Redesign in `/Users/user/Developer/Hikam/travel-timeline-pro`. Task 1 added `test/ui-contract.test.js`; it is intentionally red for future landmarks. Read this brief first — it is your exact task requirements. Do not dispatch subagents. Work directly in this workspace.

## Files and scope

Modify only `index.html` CSS in the existing `<style>` block. Do not modify `app.js` or markup in this task.

## Requirements

Add these CSS tokens exactly:

```css
:root {
  --bg: #0b0f14;
  --surface: #121923;
  --surface-raised: #182230;
  --border: #263342;
  --text: #f4f7fb;
  --muted: #9aa7b6;
  --accent: #7c83ff;
  --export: #f2b84b;
  --danger: #ef6b73;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
}
```

Add or update these base rules:

```css
body { background: var(--bg); color: var(--text); }

.app-panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
}

.action-button {
  min-height: 42px;
  border: 1px solid var(--border);
  border-radius: 10px;
  transition: transform 160ms var(--ease-out), background-color 160ms ease,
    border-color 160ms ease, color 160ms ease;
}

.action-button:active { transform: scale(0.97); }
.action-button:focus-visible,
button:focus-visible,
input:focus-visible,
summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
```

Add grid rules exactly for the future sibling landmarks:

```css
.app-grid {
  display: grid;
  grid-template-areas:
    "import preview"
    "settings preview";
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 24px;
  align-items: start;
}

[data-area="import"] { grid-area: import; }
[data-area="preview"] { grid-area: preview; }
[data-area="settings"] { grid-area: settings; }

@media (min-width: 1024px) {
  [data-area="preview"] { position: sticky; top: 80px; }
}

@media (max-width: 1023px) {
  .app-grid {
    grid-template-areas: "import" "preview" "settings";
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  [data-area="preview"] { position: static; }
}
```

Replace the broad `.mockup-frame { transition: all ... }` with explicit preview ratio transitions only. Do not remove `mockup-916`, `mockup-11`, or `mockup-169`. Do not add new dependency or change JavaScript.

## Verification

Run:

```bash
node --check app.js
node --test test/ui-contract.test.js
```

Expected: JS syntax passes; contract test remains red only for missing markup/accessibility markers because Tasks 3–5 have not run yet.

Write full report to `.superpowers/sdd/2026-08-26-studio-split-view-redesign/task-2-report.md` with files, tests, output, self-review, and concerns. Return only short status, test summary, report path, and concerns. Do not commit because this checkout has no Git metadata.
