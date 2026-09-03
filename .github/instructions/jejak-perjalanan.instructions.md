---
name: "MapStory Conventions"
description: "Use when modifying MapStory HTML, JavaScript, CSS, tests, or product documentation. Covers client-side privacy, Atlas Pagi UI, DOM contracts, WebM export copy, accessibility, and verification."
applyTo: "{index.html,app.js,test/**/*.js,*.md}"
---
# MapStory Conventions

- Preserve the client-side, privacy-first architecture. Do not add a backend, account flow, remote storage, tracking, or transmission of imported travel files without an explicit product decision.
- Keep the product upload-only: accept only user-owned Google Maps Timeline JSON, with no embedded routes, sample buttons, CSV/Flighty import path, or automatic demo animation.
- Keep customer-facing UI copy, inline errors, status badges, and guides in Indonesian. Keep `<html lang="id">`.
- Export output is WebM. Keep UI copy truthful (`Ekspor video WebM`); do not change it to MP4 because the legacy runtime ID is `btn-export-mp4`.
- Preserve each runtime DOM ID and the existing selector contracts in `index.html`. If a change truly requires an ID or selector change, update `app.js` and `test/ui-contract.test.js` in the same change.
- Preserve studio landmarks and mobile DOM order: `data-layout="studio"`, then Import -> Preview -> Settings through `data-area="import"`, `data-area="preview"`, and `data-area="settings"`.
- Follow the Atlas Pagi system. Reuse `--atlas-*` CSS tokens, keep Voyager Atlas (`voyager`) as the default map style, and retain the dark map preview frame unless the design specification changes.
- Maintain accessibility: minimum 42px effective targets for primary controls, visible `:focus-visible`, reduced-motion support, correct ARIA state, keyboard preview playback, and keyboard-operable seek behavior.
- Treat map operations as asynchronous. Keep serialized style changes with `mapStyleChangePending` and `map.once('idle')`; schedule resizing after aspect-ratio changes with `requestAnimationFrame(() => map.resize())`.
- Preserve render performance safeguards: DOM vehicle marker, cached GeoJSON updates, and no unnecessary map/source updates per animation frame.
- When product behavior, constraints, requirements, or visual decisions change, synchronize `spec.md`, `requirements.md`, `design.md`, and `task.md`.

## Validation

After modifying application code, markup, or the UI contract, run:

```text
node --check app.js
node --check test/ui-contract.test.js
node --test test/ui-contract.test.js
```

For parser, MapLibre, playback, responsive layout, or MediaRecorder export changes, also verify the affected browser flow. Passing the UI contract test alone does not prove WebGL or export runtime behavior.
