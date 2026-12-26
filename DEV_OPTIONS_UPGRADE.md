# Developer Options Upgrade

## Purpose

The developer sidebar is a character-specific test bench and a temporary way to inspect or alter a run while testing. Open it with the gear button or `H`; `S` remains the slide control.

## Implemented

- Selecting a character updates the lab with that character's voice tests, registered abilities, and ultimate details.
- Voice tests include standard lines and keys from the selected character's `voice.lines`, `voice.audio`, abilities, and ultimate. The latest playback result identifies the audio path or fallback outcome.
- Ability buttons run the selected character's registered ability. The lab refreshes when a different character is selected, including characters added to `window.OFFICERS`.
- Live diagnostics show the current run, selected character, lane, score, coins, next ability, active ability/ultimate phase, object counts, active hacks, and last voice result.
- Test hacks provide God mode, infinite run coins, a 0.5x–2x time scale, +100 run coins, selected obstacle spawning, and a selected-character ultimate trigger.
- Every new or restarted run resets God mode, infinite coins, and time scaling to their normal defaults; test hacks can still be enabled from the Dev sidebar during a run.
- Runs modified with a hack or test action do not update the saved high score or banked coins.
- The roster has a fixed minimum height so its character buttons remain visible and clickable in the expanded sidebar.

## Files changed

- `index.html` — character lab, test-hack controls, and live diagnostic sections.
- `css/settings.css` — sidebar, roster, and test-control layout.
- `js/core/game-state.js` — developer hack state and test-run tracking.
- `js/ui/chaser-select.js` — dynamic character test panel and live telemetry.
- `js/audio/sound-and-voice.js` — report audio playback and fallback status.
- `js/gameplay/abilities.js` — let God mode ignore coin-tax effects.
- `js/gameplay/spawning-and-hud.js` — add controlled test-obstacle spawning.
- `js/gameplay/update.js` — apply God mode and infinite-coin behavior.
- `js/gameplay/game-flow.js` — prevent test-run results from being saved.
- `js/main.js` — connect the developer controls.

## Adding a character for the lab

Register the character in `window.OFFICERS` with its `voice` profile, `abilities`, and optional `ultimate`. Ability and ultimate entries should provide an `id`, a label/name, and the existing runtime callback (`onStart` for abilities). Voice buttons are generated from the registered keys, so no character-specific panel markup is needed. An image uploaded through the current quick-test control is only a portrait; it does not add audio, abilities, or an ultimate by itself.

## Verification completed

- JavaScript syntax check passed for all 19 `.js` files.
- Browser smoke test confirmed the roster can select Hawking and Trump and that their different voice keys, abilities, and ultimate details appear.
- Browser test confirmed speed control, test obstacle spawning, voice-status reporting, and ability activation.
- Browser test confirmed the test run remains playable with God mode enabled and does not write score or coin-bank values to local storage.

## Follow-up items

- [ ] Add the intended MP3 files and confirm their paths. The current `audio/` folder has no files, while the game configuration refers to `AUDIO/`; until assets are supplied, voice playback reports and uses the available fallback.
- [ ] Remove or provide the optional officer scripts referenced by `index.html` that are not present in `officers/`; the two registered officers load, but the unused script references currently produce 404 requests.
- [ ] When a new officer is added, test its portrait, voice assets, each ability, and ultimate from the character lab.
