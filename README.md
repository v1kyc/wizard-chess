<div align="center">

<h1>Wizard Chess</h1>

<p>
  A 2D chess game that runs in your browser.<br>
  Original art and film-style animated captures are planned.
</p>

<p>
  <a href="CHANGELOG.md"><img alt="Version" src="https://img.shields.io/github/v/tag/v1kyc/wizard-chess?sort=semver&label=version"></a>
  <a href="LICENSE"><img alt="Licence: GPL-3.0-or-later" src="https://img.shields.io/badge/licence-GPL--3.0--or--later-blue"></a>
  <a href="https://github.com/v1kyc/wizard-chess/actions/workflows/deploy.yml"><img alt="Deploy to GitHub Pages" src="https://github.com/v1kyc/wizard-chess/actions/workflows/deploy.yml/badge.svg"></a>
</p>

<h3><a href="https://v1kyc.github.io/wizard-chess/">Play it in your browser</a></h3>

</div>

---

Wizard Chess is at an early stage. The rules are in place and you can play against the computer, choosing your side and one of five levels, but the pieces are still placeholders (coloured circles with a letter). There is no sound yet.

## What works today

| Feature | Status |
| --- | --- |
| 8x8 board that scales to fit the window, labelled, with your side at the bottom | Done |
| Click a piece, then a target square, to move | Done |
| Only the side to move can be selected; illegal moves are ignored | Done |
| Legal target squares are tinted; the selected square gets a border | Done |
| Pieces slide to their new square (250 ms); the rook slides with the king when castling | Done |
| Rules via chess.js: castling, en passant, check, checkmate, stalemate, draws | Done |
| Result shown in the middle of the board, for example "White won, by Checkmate" or "Draw by Stalemate" | Done |
| Pawn promotion (always to a queen for you; the computer may choose another piece) | Done |
| Computer opponent: Stockfish 19 in a Web Worker, five difficulty levels | Done |
| Side panel: your opponent, Restart, and New Game to go back to the menu | Done |
| Promotion picker | Planned |
| Start menu: choose your side and the difficulty | Done |
| Original piece art | Planned |
| Film-style capture animations | Planned |
| More languages | Planned |

## Roadmap

No dates are set.

- [ ] Original piece art
- [ ] Film-style capture animations
- [ ] Promotion picker
- [x] New Game button
- [x] Menu: choose your side and one of five difficulty levels
- [x] Flip the board when you play black
- [ ] More languages (UI strings live in `src/locales/en.json`)

## Built with

| Part | Tool |
| --- | --- |
| Rendering | [Phaser 4](https://phaser.io/) |
| Page that hosts the canvas | [Svelte 5](https://svelte.dev/) |
| Language | TypeScript |
| Dev server and build | [Vite](https://vite.dev/) |
| Chess rules | [chess.js](https://github.com/jhlywa/chess.js) |
| Tests | [Vitest](https://vitest.dev/) |
| Formatting | [Prettier](https://prettier.io/) |
| Computer opponent | [Stockfish.js](https://github.com/nmrugg/stockfish.js) 19, lite single-threaded build |

## Run it locally

Clone the repo and install the dependencies with npm. Then use these scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Make a production build |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the Vitest tests |
| `npm run check` | Type-check the project |
| `npm run format` | Format all files with Prettier |
| `npm run format:check` | Check formatting without changing files |

Tunables (square size, colours, hints, animation duration, default locale) live in `src/config.ts`. The five difficulty levels (Stockfish skill and think time) are in `config.ai.levels`.

<details>
<summary><strong>How the code is laid out</strong></summary>

```text
src/config.ts            all tunables
src/main.ts              entry point
src/App.svelte           root component
src/chess/               game-state.ts (GameState class over chess.js),
                         match.ts (Match: runs a game between two players),
                         players/human-player.ts,
                         notation.ts (square and cell helpers, castling rook),
                         index.ts
src/engine/              engine.ts (Stockfish worker wrapper), engine-player.ts,
                         uci.ts (reply parser), index.ts
src/game/                board.ts (pixel geometry), pieces.ts (piece factory),
                         scenes/BoardScene.ts
src/lib/                 StartMenu.svelte, GameCanvas.svelte (Phaser canvas wrapper),
                         options.ts (menu choice type), helpers.ts, i18n.ts
src/locales/en.json      UI strings
tests/                   Vitest tests
public/assets/           board/ and sprites/ (empty, for art)
public/engine/           Stockfish.js files, with its licence and a notice
.github/workflows/       ci.yml, deploy.yml
```

</details>

## Contributing

- **Format before you commit.** Run `npm run format`. CI and the deploy workflow fail on unformatted code. Prettier uses single quotes, semicolons and 100 columns.
- **Set up blame once.** After cloning, run `git config blame.ignoreRevsFile .git-blame-ignore-revs` so `git blame` skips the one big formatting commit. GitHub does this for you.
- **Commit messages** follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`).
- **Changes** go in `CHANGELOG.md` ([Keep a Changelog](https://keepachangelog.com/)). Versions follow [semantic versioning](https://semver.org/), with tags like `v0.7.0`.
- **Checks.** Pull requests run the format check, type check, tests and build.
- **Editor setup.** Zed project settings and tasks are in `.zed/`. Phaser and Svelte agent skills for Claude Code are in `.claude/skills/`.

## Licence

Wizard Chess is free software under the GNU General Public License, version 3 or later (GPL-3.0-or-later). See [LICENSE](LICENSE).

The computer opponent is Stockfish.js 19 (c) 2026 Chess.com, LLC, based on [Stockfish](https://github.com/official-stockfish/Stockfish), under the GNU General Public License v3. The unmodified engine files, the licence text and a notice are in [`public/engine/`](public/engine/).
