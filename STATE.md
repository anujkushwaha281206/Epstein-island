# Highway Dash — Project State & Changelog

Last updated: December 26, 2026

## 1. Folder Structure
- `index.html` — Main HTML, HUD, overlays, left-side Dev sidebar (`H`), script loader
- `css/`
  - `base.css`, `hud.css`, `screens.css`, `settings.css`, `animations.css`, `carousel-shop.css`
- `js/`
  - `data/config.js` — `DEFAULT_OFFICER`, `AUDIO_CONFIG`, `ABSURD_EXCUSES`, `chaserRegistry`
  - `core/chaser-images.js` — Safe image preloader (`.png`/`.jpg` fallback)
  - `audio/sound-and-voice.js` — Web Audio `SoundFX` + `VoiceFX` (per-officer MP3 → default MP3 → SpeechSynthesis) with `onDone` callbacks
  - `core/setup-and-saves.js` — DOM refs, `localStorage` high score & JSON coin bank export
  - `core/game-state.js` — 3D camera, `project3D`, player/guard/ultimate/Trump states
  - `ui/chaser-select.js` — 3D cylindrical carousel, `cycleChaser`, Dev diagnostics + ability test buttons
  - `ui/chaser-drawing.js` — `drawChaserAvatar`, preview canvases, roster list
  - `gameplay/abilities.js` — `pickNextAbility`, `buildAbilityContext` (`vacuumCoins`, 8 Executive Orders, `fake_bus`, `red_carpet`)
  - `gameplay/game-flow.js` — `resetRun`, `startGame`, `grantEscape`, `triggerCaughtOrMiniEvent`, `triggerGameOver`
  - `gameplay/controls.js` — Keyboard (WASD/Arrows/Space/P/`H` sidebar), touch swipe, Executive Order locks
  - `gameplay/spawning-and-hud.js` — Spawners, particles and debris shards, floating texts, HUD/Ult bar updates
  - `gameplay/update.js` — Main `update(dt)`, `updateGuardAI`, Hawking & Trump 3-stage Ultimates, shared missile targeting, Hawking obstacle destruction, Paparazzi flashes
  - `render/road-and-sky.js` — Atmospheric sky, distant skyline, layered asphalt/shoulders/markings, lane highlights, Hormuz Destroyer Ships, Attack Helicopters, missile trails and pinpoint markers
  - `render/objects-and-characters.js` — Detailed city buildings, trees, streetlights, billboards, 3D obstacles (bus/fake_bus/car/barrier/gantry/black_hole), coins, player, chaser, clones, vacuum coins, rotating debris shards, floating texts, Executive Order stamp, Paparazzi flash
  - `js/main.js` — `gameLoop`, UI event bindings, safe startup
- `officers/`
  - `officer_hawking.js` — Hawking (Rocket Turbo, Gravity Pull Wave, 2-Lane Black Hole, Singularity Overdrive, Math Escape, 3-act Black Hole cutscene)
  - `official_trump.js` — Trump on foot (Dual-lane Tariff Vacuum clone, 8 Executive Orders, late-flicker Fake News buses, Paparazzi Red Carpet, Presidential Overdrive: Tariff Dash → Hormuz Ships → Ships + Helis, Art of the Deal escape, 3 randomized cutscenes)
  - `officer_2.js` – `officer_5.js` — Additional officer templates

## 2. Recent Changes
- Split monolithic HTML into clean modular `css/`, `js/`, and `officers/` architecture.
- Added non-blocking left-side Dev sidebar toggled with `H` + per-ability test buttons.
- Added `waitingForVoice` callback gating so officer abilities/ultimates announce cleanly before firing.
- Upgraded Trump: walking on foot, dual-lane Tariff Vacuum clones (`vacuumCoins` + `< 10` coins game-over), 8 randomized Executive Orders with center stamp, Paparazzi Red Carpet camera flashes, and 3-stage Hormuz Blockade (3 Naval Destroyers + 2 Attack Helicopters).
- Restored full 3D obstacle, coin spin, and player slide dust graphics.
- Upgraded the road and scenery with a warm atmospheric sky, distant hills and city skyline, detailed roadside buildings and trees, streetlights and signs, textured asphalt, shoulders, edge reflectors, and sharper lane markings.
- Hawking's active ultimate now shatters obstacles in his lane and along each rocket's path, with visible rotating debris and impact feedback; ordinary obstacle collisions remain unchanged.
- Trump ship and helicopter attacks now share a three-lane target history, use fast visible missile trails and lane telegraphs, and explain the specific missile that caught the player.
- Smoothed Trump's three caught cutscenes with animated transitions, a more detailed moving tanker scene, continuously animated boardroom/tariff finales, and wall-clock timing that stays in sync when browser animation frames are throttled.
- Reworked Trump's cutscene character staging so his portrait is connected to an animated suit/body instead of appearing as a floating head; new and restarted runs now reset all test hacks to normal/off.
- Verified all three Trump cutscene variants advance through the full-screen sequence and return to the looping game-over preview; JavaScript syntax and diff whitespace checks pass.
- Verified a pre-change local snapshot at `C:\Users\akush\Downloads\highway-dash-backup-20261226-0951`; all 150 files matched by SHA-256 before these ultimate/cutscene changes.
- Verified the current 166-file local snapshot at `C:\Users\akush\Downloads\highway-dash\highway-dash-backup-20261226-101125` before this cutscene/default-hacks update.

## 3. Open Items / Notes
- Power Shop slots 1–4 are currently placeholders ("Coming Soon").
- Verify `index.html` script paths match exact local folder names (`officers/stephenHawking.js` vs `officers/officer_hawking.js`).