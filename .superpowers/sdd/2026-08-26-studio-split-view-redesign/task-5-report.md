# Task 5 Report: Preview Stage, Playback, and Export Controls

## Files changed

- `index.html`
  - Replaced the prior right-column wrapper with one top-level `<section data-area="preview" aria-label="Video preview">` sibling of the import and settings areas.
  - Put the retained preview frame in an `app-panel` and the retained playback/export controls plus inline progress in a second `app-panel`.
  - Preserved all requested runtime IDs, the `mockup-916`, `mockup-11`, `mockup-169`, `dynamic-island`, and `ios-home-bar` hooks, and all existing button IDs.
  - Made play secondary, restart quiet, export the only amber primary action, and kept cancel as a quiet destructive action.
  - Added `max-width: 100%` and `box-sizing: border-box` to `.mockup-frame`, retaining explicit width/height/border-radius transitions and adding narrow-viewport dimensions for each aspect class.

## Verification

```text
$ node --check app.js
(exit 0; no output)

$ node --test test/ui-contract.test.js
✔ preserves runtime DOM IDs
✔ exposes studio grid landmarks
✔ exposes accessible interaction hooks
ℹ tests 3
ℹ pass 3
ℹ fail 0
```

## Self-review

- The preview landmark appears once as an HTML element and has `aria-label="Video preview"`.
- The 32 required preview, playback, export, and offscreen-canvas IDs each appear exactly once.
- Map/HUD internals and the aspect-ratio classes remain on the original frame element, so existing `app.js` ID lookups and class toggles remain valid.
- Export progress remains inline in the playback/export panel; no modal, dependency, format, or completion UI was added.

## Concerns

- The required syntax and contract checks are static; browser interaction, MapLibre rendering, and actual MP4 export were not exercised in this task.
- No Git metadata is present in this workspace, so no commit was created.

## Fix round 1

### Changes

- Added final `.mockup-916`, `.mockup-11`, and `.mockup-169` rules with their explicit aspect ratios and `height: auto`, so a constrained width preserves the preview ratio at 1024–1069px and narrower viewports.
- Replaced all six `transition-all` utilities with explicit transition properties: drop-zone border/background, dynamic-island transform/opacity, tap-feedback opacity/transform, HUD opacity, and both progress widths.
- Corrected the required runtime-ID count from 33 to 32.

### Verification

```text
$ node --check app.js
(exit 0; no output)

$ node --test test/ui-contract.test.js
✔ preserves runtime DOM IDs
✔ exposes studio grid landmarks
✔ exposes accessible interaction hooks
ℹ tests 3
ℹ pass 3
ℹ fail 0

$ node -e "const fs=require('fs');const html=fs.readFileSync('index.html','utf8');const css=html.match(/<style>([\\s\\S]*?)<\\/style>/)[1];for(const name of ['mockup-916','mockup-11','mockup-169']){const rules=css.match(new RegExp('\\.'+name+'\\s*\\{[^}]*\\}','g'))||[];const finalRule=rules.at(-1)||'';if(!/aspect-ratio\\s*:/.test(finalRule)||!/height\\s*:\\s*auto/.test(finalRule)){throw new Error(name+' lacks a final aspect-ratio and height:auto rule')}}console.log('Focused aspect assertion: all three classes have final aspect-ratio and height:auto rules.');"
Focused aspect assertion: all three classes have final aspect-ratio and height:auto rules.

$ rg -n 'transition-all' index.html
(exit 1; no matches, as expected)
```

### Concerns

- The focused checks confirm markup/CSS contracts only; browser rendering, MapLibre interaction, and MP4 export were not exercised.
