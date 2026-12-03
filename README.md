[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zziayindu/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zziayindu/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# 🔥 Wordforge — build words from parts

An entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100 prize pool, 10 paid places).

## The game

You never see the word — only its meaning and its pieces. Each round shows a
**clue** (a definition) and a **tray of word-parts** — prefixes, roots and
suffixes, with two decoys mixed in. Click the parts in order to forge the word
that matches the clue, then press **FORGE IT**.

- **The twist:** a word is a machine built from parts. `UN + BREAK + ABLE =
  UNBREAKABLE`. You rebuild words from their morphology instead of guessing
  letters.
- **Readable feedback:** a wrong forge tells you exactly how many parts sit in
  the right place, and colours each slot green or red — keep the good ones,
  swap the rest.
- **Scoring:** 100 points per word, +25 per extra part, +10 per streak step,
  with a first-try bonus in the tally. 8 rounds per game, 60 words in the bank.
- **Decoy safety:** the tray can never spell a different real word from the
  bank — every decoy pair is checked when the round is dealt.

## Controls

Mouse / touch to click parts · keys **1–7** pick a tray part ·
**Backspace** takes the last part back · **Enter** forges (or moves on).

## Play it

Static files, no build step, no network:

```sh
node serve.mjs   # serves game/ on http://127.0.0.1:8080
```

Open the page in desktop Chrome and play. `main.ts` (Node 22, standard
library only) hands the game in: it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — page shell and the three screens (start / play / end)
- `game/styles.css` — the forge look: big type, ember orange on charcoal
- `game/src/words.js` — the 60-word bank: word, parts, clue
- `game/src/rng.js` — seeded shuffle so a game replays from a seed
- `game/src/game.js` — the rules: rounds, decoys, scoring, feedback
- `game/src/ui.js` — rendering, input and the screenshot states
- `game/src/main.js` — boot
- `screenshots/` — real renders: how-to-play, a round in progress, a correct
  forge with its points, and the final tally
