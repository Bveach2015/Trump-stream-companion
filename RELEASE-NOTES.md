# Release notes — 1.0.0-rc1

Built October 25, 2026. This package is an offline release candidate for review.

## Improvements delivered

- Separate visual Studio with live preview, three behavior presets and portable settings import/export.
- One-click export of a self-contained OBS HTML containing the selected settings and artwork.
- Editable phrases with per-message gestures, enable switches and safe text rendering.
- Independent action toggles and immediate preview buttons.
- Character height, home position, walking range, bottom offset, walking speed, event gap and pre-event pause controls.
- Speech font, colors, width, duration and text size controls, with automatic shrinking for long messages.
- Transparent 1920 × 1080 composition that fits a 16:9 viewport without stretching.
- Distance-based walking cadence, dedicated left/right turns and return-home logic before events.
- New front-facing blink and nod/smile sprites, plus subtle continuous breathing.
- A 72-pose cache with measured crop boundaries and shared foot baselines; no frame touched the renderer's border in the direct canvas checks.
- Crisp sprite playback by default; optional short dissolves. 12/24/30/60 FPS choices.
- Pause/resume behavior for document and OBS visibility signals, with no hidden-time catch-up.
- Empty configuration handling, settings range validation, bounded event selection and reduced-motion mode.
- Setup guide, example settings, silent demo, source files and reproducible tests.

## Tests completed

- Nine deterministic scheduling scenarios, six simulated hours each (54 simulated hours total): Balanced, Quiet, Showtime, small/left, large/right, walking off, reduced motion, one event and no events.
- Centered event execution, required standing pause, valid frame IDs, walking bounds, event timing and manual animation triggers.
- Direct rendering of all 72 poses using a native Canvas 2D implementation; contact sheet visually reviewed and canvas-edge checks passed.
- Overlay runtime loading and logical-clock checks using the actual renderer, with a simulated document. Pause/resume, document visibility, OBS visibility, parent-message validation and configuration replacement passed.
- Both built HTML script bundles parse. Settings export preserves text and escapes closing script tags. All Studio control IDs resolve.
- A silent demo is generated from the actual scheduler and sprite renderer. The demo's background and labels are not present in the OBS export.

These are simulations and direct canvas tests, not 54 hours of OBS playback. The browser download was unavailable in the build environment, so full rendered browser UI testing could not be completed.

## Remaining work before commercial launch

1. **Actual OBS/CEF acceptance testing:** Windows and any other platforms you plan to support. Check import/export downloads, editor controls, long text, source hide/show, scene switches, frame rate and a multi-hour session.
2. **Final art pass:** some facial proportions, hair silhouettes and poses vary between the existing generated atlases. Hat lettering is small and not uniformly legible. These should be redrawn/cleaned by an artist before promising premium animation quality.
3. **More drawn in-between poses:** this version has 72 discrete poses plus continuous position/breathing animation. It does not have 24 unique hand-drawn frames for every second, or a fully rigged character. Sparse transitions and props can still change abruptly; optional dissolves soften them but do not add actual poses.
4. **Precise foot contact:** gait timing now follows travel distance, but the generated walk poses do not perfectly lock the planted foot. No claim of physically accurate locomotion is made.
5. **Commercial review and buyer terms:** ownership/use permissions, public-figure depiction, branding, platform rules and license wording need your review. This package does not establish or guarantee rights clearance.
6. **Store operations:** set a support address, refund policy, delivery instructions, supported versions and update policy. Those details have not been invented or published for you.

## Scope

No site was published, no listing was created, no payment system was connected, and no messages were sent to third parties. There is no voice cloning, music, analytics or account login.

## Source layout

- `src/core.js`: defaults, validation, presets and animation scheduler.
- `src/renderer.js`: isolated pose cache and canvas drawing.
- `src/overlay.js`: browser integration, visibility and preview messaging.
- `src/studio.html` / `src/studio.js`: settings UI.
- `src/assets.json` / `src/metadata.json`: embedded image data and crop/anchor metadata.
- `src/build.py`: rebuilds the two self-contained HTML files with Python 3.
- `src/make_metadata.py`: regenerates pose metadata using Pillow and NumPy.
- `tests/`: Node test and demo scripts. Canvas tests require `@napi-rs/canvas`; install developer dependencies with `npm install` in this folder. Engine/package tests require only Node. Rebuilding the demo also requires ffmpeg. The distributed HTML files need none of these developer tools.

Run `node tests/test-engine.cjs` and `node tests/test-package.cjs` from this extracted product folder. Rebuild with `python3 src/build.py`. Changes to embedded assets require rebuilding both HTML files.
