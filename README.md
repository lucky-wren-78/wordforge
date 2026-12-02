[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lucky-wren-78/wordforge/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lucky-wren-78/wordforge/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordforge — Melt Two Words Into One

A small, complete, original word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

The forge shows you two words and a clue. Type the single word they melt into — a real portmanteau — before the clock runs out. **SMOKE + FOG = SMOG.**

## How it plays

- **10 rounds a shift.** Each round melts a different pair from a deck of 48 real portmanteaus (brunch, motel, staycation, hangry, …), drawn in a seeded order — `?seed=N` replays an exact shift.
- **25 seconds a round.** A correct melt pays 100 points plus a time bonus for seconds left.
- **Streak heat.** Correct melts in a row heat the forge: ×2 after two in a row, OVERDRIVE ×3 after four. One miss cools it back to ×1 — and costs a spark.
- **3 sparks.** Lose them all and the forge goes cold; finish all 10 rounds for a grade from Apprentice to Master Smith.

## Controls

Type the letters, **Enter** to forge, **Backspace** to erase. Buttons work with the mouse too. No install, no network: serve `game/` with any static server and open `game/index.html` in desktop Chrome.

```sh
node serve.ts   # then open http://localhost:8080
```

## Files

- `game/` — the game: `index.html`, `src/style.css`, and ES modules split by job (`config`, `words`, `random`, `world`, `input`, `render`, `shots`, `main`).
- `screenshots/` — 4 staged shots from the real game (`shots.json` maps each to its `?shot=` scene).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
