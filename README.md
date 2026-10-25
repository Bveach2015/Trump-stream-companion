# Tinkerton Companion Studio

Version **1.0.0-rc1** · October 25, 2026

Start by opening **START-HERE.html**. The files work offline.

## What's included

- **Companion-Studio.html** — settings editor, live preview, presets, phrase editor, action controls, and animation tests.
- **Trump-Companion-OBS.html** — self-contained transparent overlay with your original phrases and balanced settings. Ready to try in OBS.
- **Companion-Demo.mp4** — silent 74-second demonstration rendered from the animation engine; its background is for the demo only.
- **SETUP-GUIDE.md** — installation and troubleshooting.
- **RELEASE-NOTES.md** — implemented changes, validation evidence, and remaining release work.
- **DISTRIBUTION-CHECKLIST.md** — product-owner decisions and launch checks.
- **Settings-Balanced.json**, **Settings-Quiet.json**, **Settings-Showtime.json** — portable presets.
- **src/**, **assets/**, **tests/** — editable source, original atlases, build script, and test scripts.

## Quick setup

1. Extract this ZIP to a normal folder before opening files.
2. Open Companion-Studio.html in a modern desktop browser.
3. Customize settings and click animation test buttons. Tests include the return-home/standing pause.
4. Click **Download OBS overlay**. This writes a new standalone HTML containing the artwork and your settings.
5. In OBS add a Browser Source, select **Local file**, and choose the exported HTML.
6. Set **Width 1920**, **Height 1080**, and enable **Use custom frame rate**, selecting the same FPS as Studio (24 by default).
7. To change an existing overlay, export again, replace/reselect the file in OBS, then refresh its cache.

The Studio preview and OBS are separate browser environments. Preview edits do **not** automatically change an already-exported OBS file.

## Release status

This is a **release candidate**, not a certification of commercial readiness. The scheduling and canvas runtime were tested here. Actual OBS/CEF and full browser-UI testing remain to be completed on your computer. Animation remains sprite-based; some pose-to-pose artwork differences remain. See RELEASE-NOTES.md before advertising it.

The character is an unofficial illustrated depiction, with user-authored speech text. It is not a recording or endorsement. No voice imitation, audio, telemetry, accounts, or online dependencies are included.
