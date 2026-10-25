# Setup and troubleshooting

## Install

Extract the ZIP first. Keep your installation folder somewhere stable. Double-click **Companion-Studio.html** to customize the overlay, or load **Trump-Companion-OBS.html** directly into OBS for the balanced preset.

In Studio, choose a preset, set a safe walking area, edit your phrases, and test the actions. The placement guides and checkerboard are only preview aids. **Download OBS overlay** produces the file to load in OBS; do not load Studio itself as your stream overlay.

In OBS create a **Browser Source**, enable **Local file**, and choose your exported HTML. Set the viewport to **1920 × 1080** and custom FPS to **24**, unless you selected another rate in Studio. Leave the source's normal transparent CSS in place. Resize the source to your scene as needed.

For a 1280 × 720 scene, you may use a 1280 × 720 browser viewport or scale the 1920 × 1080 source down; the composition retains its 16:9 layout. Other aspect ratios are fitted with transparent unused space rather than stretched.

OBS's official reference describes Local file, viewport dimensions, custom FPS, and the source lifecycle options: https://obsproject.com/kb/browser-source

## Scene changes

For continuity, leave **Shutdown source when not visible** and **Refresh browser source when scene becomes active** off. In Studio keep **Pause while the source is hidden** on. The overlay listens for document visibility and OBS visibility events and resumes without catching up on missed actions. If your OBS build does not emit the visibility event as expected, test your preferred lifecycle settings before going live.

If you enable shutdown or refresh, the HTML restarts when it reloads, beginning at home with a new random event interval. A refresh does not recover an event midway through an animation.

## Customization

- **Quiet / Balanced / Showtime:** timing and walking-speed presets. They preserve phrases and action selections.
- **Event gap:** time from the end of an event to the start of the next event. Randomized within the chosen range. Minimum is 45 seconds. Returning home and settling occur near the end of that gap.
- **Standing pauses:** time between walks, separate from event frequency.
- **Home:** where events happen. The character returns there and stands for the selected settling time.
- **Walking area:** one continuous safe horizontal zone. It does not navigate around multiple separate obstacles. Choose a zone that avoids your camera, captions and alerts.
- **Size and bottom offset:** approximate character height and distance above the bottom. Bounds are clamped to keep the character's rendering area inside the frame.
- **Speech:** up to 30 phrases, 140 characters each; individual enable switches and gesture selectors. Empty or disabled phrases do not enter automatic rotation. With only one phrase enabled, repetition is expected.
- **Actions:** disable individual automatic gestures. A manual test can still preview a disabled action.
- **Reduced motion:** holds the standing pose and displays messages, without walking or animated gestures.
- **Soft transitions:** optional short pose dissolves. Off by default because pixel art is crisper without ghosted poses.
- **Playback:** 12, 24, 30 or 60 FPS. Higher FPS smooths movement and breathing, but does not create additional drawn poses.

The script has no voice audio. Message text is safely rendered as text, not executable HTML.

## Portable settings

**Save settings** downloads JSON. **Import settings** restores it. Studio also attempts to save a draft in your browser, but local-file storage behavior varies. Download a JSON backup before moving files, switching browsers or clearing browser data.

Importing settings changes Studio; export a new overlay to apply them to OBS. Your exported overlay is self-contained and does not read Studio's browser storage.

## Common issues

**The overlay looks blank:** By default it stands silently for 90–180 seconds between events. The background is transparent. Check that the source is visible and above your scene background. Use Studio's tests to preview immediately.

**I see the editor/checkerboard on stream:** Select the exported OBS HTML, not Companion-Studio.html.

**My edits are missing:** Export again, replace or reselect the HTML in OBS, then use Refresh cache of current page.

**Motion seems too busy:** Use Quiet companion, disable pacing, reduce walking speed, or enable reduced motion.

**Poses look ghosted:** Turn off Soft pose transitions and export again.

**The character overlaps my camera:** Reduce size and restrict the walking area. Home must be inside the selected zone.

**Text is too small or long:** Shorten the phrase, widen the bubble, or increase font size. Very long messages automatically shrink to fit.

**Preview will not load:** Extract the ZIP, reopen Studio in a current desktop browser, and try the default OBS HTML directly. Artwork is embedded; no network is needed. If browser security extensions block local iframe scripts, allow this local file or use another browser.

**A test doesn't fire immediately:** It returns to the home position and waits for the standing pause first. Resume the preview if paused.

**No events happen:** Check the action toggles and enabled phrases. All may be disabled intentionally for a standing/walking-only companion.

**Performance:** Start at 24 FPS and a small or medium character. Avoid adding duplicate browser sources unnecessarily. Hiding/pausing conserves animation work, but the cached artwork remains in memory while the page is loaded.

## Support details to collect

Include product version, operating system, OBS version, selected FPS, a settings JSON backup, which action fails, and a short screen recording. Reproduce with the default balanced settings before reporting an issue.
