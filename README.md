# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/cocolats18-svg/best-spot-the-difference-game-20261216-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/cocolats18-svg/best-spot-the-difference-game-20261216-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two pictures, almost twins. Hunt every difference before the lanterns dim.

Three hand-drawn canvas scenes — **Harbor Dawn** (7 differences), **Night
Market** (8) and **Observatory Ridge** (10) — each painted twice, the twin
carrying small, fair changes: a lighthouse stripe repainted, a lantern
glowing violet, an owl that closed its eyes.

- Click a difference in either picture (or move the crosshair with the arrow
  keys and press Enter). A mirrored ghost cursor on the other panel helps you
  compare the same spot in both.
- Found differences get a golden ring, a green tick and a burst of sparks;
  quick consecutive finds build a combo worth bonus points.
- Wrong clicks cost 5 seconds and 25 points. Three hints per scene circle
  one hiding difference in dashed blue.
- Beat the clock for a time bonus and up to three stars; run out and the
  missed differences are revealed in dashed red so you can study them.
- Synthesized chimes (no audio files), `H` hint, `R` restart, `M` mute.

## Run it

Serve `game/` with any static file server and open `index.html`, or just open
`game/index.html` in a desktop browser. No network, no build step.

`main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## Layout

- `game/index.html` — page and HUD
- `game/style.css` — lantern-lit styling
- `game/src/scenes.js` — the three picture pairs and their difference tables
- `game/src/game.js` — state, input, timer, markers, hints, scoring
- `game/src/audio.js` — synthesized WebAudio chimes
- `screenshots/` — renders of the game in play (first by name is the cover)
