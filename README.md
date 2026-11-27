# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/shayn1825/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/shayn1825/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble or Gone — The Great Turkey Escape.** Thanksgiving is coming and the farmer wants YOU for dinner. Outrun him across the farmyard, through the barn and out of the kitchen: jump fences, logs and the glowing oven, slide under flying carving knives and low branches, hide in the haystacks while he searches, grab corn and golden feathers — and reach the woods 2000 m away before he catches you or your three lives run out.

A complete, original, offline HTML5 canvas game: title screen, three stages that grow harder, a live HUD (score, distance, stage, lives, farmer-gap meter), caught and escaped endings with restart, synthesized Web Audio sound (gobbles, chimes, alarms, fanfare — no audio files), and all art drawn in code.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network requests.

## Play

- **SPACE / UP** — jump (fences, logs, pumpkins, the oven)
- **DOWN** — slide under knives and branches; press DOWN near a haystack to hide
- **RIGHT** — sprint (the farmer falls back) · **LEFT** — slow down
- **P** — pause · **M** — mute

## Files

- `game/` — the playable game (`index.html` + `src/` split by job: config, audio, input, art, world, game, main)
- `screenshots/` — four real renders of the game (title, farmyard run, kitchen run, escaped ending)
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun's dossier library, copied from the kit unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
