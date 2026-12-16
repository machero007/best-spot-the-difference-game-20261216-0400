# best-spot-the-difference-game-20261216-0400

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/machero007/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/machero007/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Atlas of Small Changes** — a cartographer's spot-the-difference journey across four hand-built illustrated plates, drawn entirely with procedural Canvas 2D (no image, font, or audio assets, no network). Each plate shows an original beside an altered copy: a botanical glasshouse at dawn (7 changes), a lighthouse harbor at dusk (9), an alpine observatory under the stars (11), and a desert caravan oasis at noon (13). Click a change on either plate and a gilt ring marks it on both, while a prominent counter tracks how many differences remain. Streaks earn bonus points, wrong guesses cost 40 points and 5 seconds with shake-and-flash feedback, and each plate grants three pulsing-ring hints. A magnifier zoom, a keyboard crosshair (arrows/WASD + Enter, Tab switches plates), pause, a plate-select menu with live previews, per-plate results with stars, and a final atlas-complete summary round it out — with synthesized WebAudio chimes, buzzes, and fanfares, subtle ambient animation (drifting clouds, twinkling stars, a sweeping lighthouse beam, shimmering water), and a mute toggle.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`. To play, serve the `game/` folder with any static file server (for example `npx serve game`) and open it in a desktop browser — or simply open `game/index.html`. Mouse/touch: click a change on either plate. Keyboard: arrows or WASD move the crosshair, Enter/Space guesses, Tab switches plates, H = hint, Z = magnifier zoom, P = pause, M = mute.

---

<sub>Entered on [make.fun](https://make.fun/?ref=nnnrkexm&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
