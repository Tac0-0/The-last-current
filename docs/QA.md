# Implementation and validation report

Validated on 10 November 2026. The application implements the complete Bulgarian narrative loop in the repository specification, with Phaser 3.90.0, Vite, vanilla JavaScript and local SVG artwork.

## Polish pass 2 (16 November 2026)

- **Audio**: the Web Audio context now starts on the first real gesture (pointerdown/keydown), gets a master gain stage, and plays louder, richer cues — build, collect, shot, leak, net-disable, boss, wave-start and victory. Verified through the DevTools protocol that a trusted click starts the context (`running`) and produces oscillators.
- **Final wave**: now a climax — roughly 55 pieces of trash (many heavier cans), a new slow, tanky „Струпване на отпадъци“ (trash clump) enemy that lingers, and clustered spawns. The playthrough reinvests earnings and upgrades before it.
- **Ending**: rebuilt as a smooth cross-fade — the water darkens first, Shelly fades out, then the lines appear one by one over a stable grid layout, with no `innerHTML` re-render flashes.
- **Final flow**: the separate final-message banner was removed. The cutscene now flows straight into chapter III and then the closing screen; „Пропусни анимацията“ jumps to chapter III and unlocks it. The last two cutscene lines were enlarged.
- **Ghost net**: redrawn as a proper draped diamond mesh with a rope border and floats.
- `npm test` (18), `npm run test:playthrough` (30/60 FPS) and `npm run build` all pass; a full headless playthrough finished with no console errors.

## Polish pass (16 November 2026)

- Reviewed every source file for logic bugs and bad practices. The 18 model tests pass, the playthrough matches at 30 and 60 simulated FPS, and the production build succeeds.
- Fixed a stale „Недостатъчно еко кредити“ hint: it now clears as soon as the chosen tower type becomes affordable instead of lingering from an earlier attempt.
- Synced the docs with the current build (author names are set; wave timings are 48.62 / 54.27 / 71.85 s).
- Redrew the Shelly turtle in `public/assets/art/turtle.svg`: a proper carapace with a marginal scute rim, a central column of five teardrop vertebral scutes, eight costal scutes with lighter centres, and a soft sheen; broad rounded paddle flippers and a rounded head, both speckled. The sage-green palette is unchanged.
- Added `.playwright-mcp/` to `.gitignore`.

## Follow-up round (10 November 2026, second pass)

All checks below were re-run after a feedback-driven revision:

- Tower pads moved into calm water beside the route, never on the current: all six pads are 102–112 design pixels from the path centreline (the river band is 61), and every pad stays inside barrier range. Ranges were retuned to 230 / 220 / 180 so off-path placement remains effective.
- The giant end-of-game trash wall was replaced by a calm sequence: the water darkens, loose debris keeps drifting downstream, and the closing words fade in one by one.
- Unaffordable tower cards stay clickable: choosing one moves the selection and shows „Недостатъчно еко кредити“ instead of keeping the previous choice.
- Empty pads never expose upgrade or sell actions; the model already refused them, and the panel is now covered by an explicit UI guard and browser tests.
- The home screen is a fixed, non-scrolling viewport at 1366×768, 1920×1080, 1600×900, 1024×640, 1366×620 and 390×844; the turtle illustration is not selectable, not draggable and takes no pointer events.
- The two authors are now set in `src/config/localeBg.js`: Дейвид Христов and Андреан Башкехайов.
- Performance: the Phaser scene skips all work while the menu is shown, the UI controller caches DOM nodes and skips unchanged text/attributes, and the loop returned to requestAnimationFrame. Headless Chromium measured 60.1 FPS average (16.65 ms average frame, 16.7 ms p95) during wave play.

Re-validation after the revision:

| Check | Result |
| --- | --- |
| `npm test` | All 18 tests passed |
| `npm run test:playthrough` | Complete successful runs at 30 and 60 simulated FPS; wave durations 48.62 / 54.27 / 71.85 seconds |
| `npm run build` | Passed |
| Browser full run (Edge/Chromium CDP harness) | Three waves at 10/10 health, net disable and surge aura observed, staged ending, chapter III, closing screen; no page or console errors |
| Browser UI flows | Build/upgrade/sell, unaffordable-card selection, empty-pad guard, Escape/pause/resume, restart, home, journal, credits, mute persistence, mobile 390×844 |
| Browser performance | 60.1 FPS average during wave play; menu phase no longer renders the hidden canvas |

## Follow-up round 2 (10 November 2026, third pass)

- The numbers on the build circles are gone. Empty spots show a quiet „+“ marker, occupied spots show the tower, and the selection panel no longer prints a pad number. Screen readers still get „Място N“ through the aria-labels.
- The tutorial panel dismisses itself on the first build action so it never covers a pad.
- The landing screen no longer selects text when the pointer is dragged across the turtle, the small hero captions got a shadow for contrast, and very short viewports (e.g. 740×360 landscape) get a compact menu that keeps the Play button visible.
- Returning to the tab now resumes the game automatically if the tab switch itself caused the pause; a manual pause stays paused.
- Chapter illustrations are warmed at start-up so opening the book no longer hitches.
- The turtle illustration was redrawn: a properly tiled carapace (offset honeycomb scutes), a smaller rounded head with an eye, nostril and jaw line, broad paddle flippers with ridges and a short rounded tail, all free of the stray lines and misplaced scutes of the first pass.

A five-part swarm re-tested the build after these changes (all via the headless Edge/CDP harness):

| Area | Result |
| --- | --- |
| Responsive + accessibility (10 viewports, keyboard, ARIA, reduced motion) | Pass after the 740×360 fix; Play reachable, Tab order sane, ARIA attributes present, focus escapes no hidden menu |
| Model logic (61 edge-case probes: phases, economy, targeting, abilities, leaks, waves, ending, path, geometry) | Pass; the only note is that upgrading a net-disabled tower is allowed, which is intentional |
| UI state machine (39 flows: build, wave→book, visibility pause, persistence, restart, home, ending, credits) | Pass; no defects |
| Visual rendering (menu, prep, tower, upgraded dot, net X, boss HUD, ending frames) | Pass; the faint range ring of the far-right pad can graze the turtle area, which is cosmetic |
| Performance + robustness (per-wave FPS, 20 restarts, 200 rapid clicks, memory, blocked asset) | Pass; ~60 FPS, no memory growth, canvas stays single, blocked art degrades gracefully with the Bulgarian load message |

## Commands actually run

| Check | Result |
| --- | --- |
| `npm install --no-audit --no-fund` | Passed; lockfile generated |
| `npm test` | All 18 tests passed |
| `npm run test:playthrough` | Complete successful runs at both 30 and 60 simulated FPS |
| `npm run build` | Passed; static output in `dist/` |
| `git diff --check` | Passed |

The build prints Vite's standard large-chunk warning for the full Phaser distribution (approximately 1.21 MB minified / 332 KB gzip). It is separated from application code into its own chunk. This is a warning, not a build failure.

## Browser validation actually performed

Used the shared Chrome browser, normal HTML controls and the real Phaser renderer. No game-state injection, extra credits, invulnerability or forced boss completion was used.

- A fresh journal showed three locked chapters.
- Dismissed the tutorial and built two skimmers on pads 03 and 04 (the revised mid-route pads), spending the starting 110 credits.
- Completed all three waves without adding or upgrading those skimmers. Shelly retained 10/10 health through normal combat.
- Chapter I opened after the plastic boss and its remaining waste resolved; credits carried into wave II with the completion bonus.
- Observed the ghost-net boss, its health bar and the temporarily crossed-out/disabled skimmer. The tower recovered and chapter II unlocked.
- Completed wave III, observed disabled building controls and the ending, and confirmed that only two chapters were unlocked during the cutscene.
- Read the exact final message, continued to chapter III, then reached the explicit “Шели не оцеля.” / “Следващата костенурка все още има шанс.” closing screen.
- Measured **271 seconds (4 minutes 31 seconds)** from pressing Start Wave I to the closing screen, including chapter reading, screenshots and inspection. This is one guided validation run, not a novice usability study.
- Refreshed: the menu returned with all three chapters still unlocked and gameplay reset to wave I.
- Started another run, built a barrier, upgraded it once, and confirmed the second upgrade was disabled.
- Tested the pause dialog, then intentionally lost with no damage-dealing defenses.
- Retried: health returned to 10/10, credits to 50, and the same upgraded barrier returned on pad 01. Previously unlocked chapters remained available.
- Sold the upgraded barrier for 45 credits (75% of 60 invested) and built a boat for 85 credits.
- Muted, refreshed, and verified the saved preference changed the button to “Включи звука”.
- Inspected the credits and all source links. The two authors are set in `src/config/localeBg.js` (Дейвид Христов and Андреан Башкехайов).
- No application-origin console errors were reported during the completed run and the subsequent control checks. Unrelated browser-extension metadata errors were excluded.
- Opened the compiled `dist/index.html` through the local preview server and verified the menu, gameplay screen and local Phaser assets load without bundle-origin console errors.

## Responsive checks

`tests/viewports.html` hosts the actual app in precisely sized frames. It is a development QA helper, not a production entry point.

| Viewport | Observed result |
| --- | --- |
| 1366 × 768 | Gameplay, HUD and shop fit; document scroll dimensions matched viewport dimensions |
| 1920 × 1080 | Document fit without overflow; game retains its 1280 × 720 design scale |
| 390 × 844 | Controls move below the field; no horizontal overflow; journal remains usable |

The chapter III dialog measured 978 × 500 CSS pixels on the laptop layout and 350 × 638 on the narrow layout, with no internal scrolling in either check. Narrow-layout checks are browser viewport checks, not physical-phone touch tests.

## Logic and pacing

The automated playthrough uses the same public model actions and initial balance as normal gameplay. Both frame rates produced wave durations of **48.62 / 54.27 / 71.85 seconds**, a 25-second ending, all three unlocked chapters and the same final state. It asserts the net ability and surge aura actually activate. It never skips bosses.

The 18 focused tests cover path endpoints, purchases/upgrades/refunds, path-distance targeting, clustered boat damage, strongest-only slowing, duplicate-kill protection and plastic splits, leaks, boss failure, exact retry restoration, paused clocks, net disable duration, surge acceleration, frame-rate independence, inactivity clamping, unavoidable endings from both 1 and 10 health, animation skipping, malformed/blocked storage, and repeated resets.

## Fixes made during browser validation

- Specified SVG raster dimensions explicitly so Phaser renders complete turtle and tower textures rather than cropped images.
- Used Canvas rendering. The loop now runs on `requestAnimationFrame` again (the timer-loop workaround was only needed for a throttled streamed display) and the model keeps clamping long deltas.
- Moved the last wave-III can and bag close enough to boss arrival for the acceleration ability to be observable.
- Cleaned up collection text when resetting, and retained the dark background after the final fade.

## Remaining limits and handoff

- The two authors are set; new members would add their names in `src/config/localeBg.js`.
- Rehearse on the actual school computer and intended browser; that hardware was not available here. No physical touch-device or Firefox/Safari run was performed.
- Sound is intentionally limited to original synthesized cues; no ambient music track is included.
- No public hosting deployment or alternate survival ending was added. Static-host deployment instructions are in the README.
- This is a desktop-first game. Narrow layouts work, but a laptop remains the intended judging setup.

Screenshots from the actual browser run are in [`screenshots/`](screenshots/).
