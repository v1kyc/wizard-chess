# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.13.1] - 2027-01-01

### Fixed

- A message appears next to the board when the computer opponent fails, instead of the game freezing silently
- Restart starts a fresh engine after one has crashed or stopped answering

## [0.13.0] - 2026-12-28

### Added

- Side panel next to the board (below it on upright screens) showing your opponent with a placeholder portrait from placehold.co
- Level names: Novice, Squire, Knight, Mage, Archmage

### Changed

- The button that restarts the game is now called Restart; New Game goes back to the start menu

## [0.12.0] - 2026-12-27

### Added

- File letters along the bottom of the board and rank numbers up the left side
- Your own side is at the bottom of the board, so playing black flips it

## [0.11.0] - 2026-12-24

### Added

- Start menu: choose your side and one of five difficulty levels (the board is not flipped yet when you play black)

### Changed

- Difficulty levels live in `config.ai.levels`; unused sprite and animation settings are gone
- UI string keys are grouped as `menu.*`, `game.*` and `color.*`

## [0.10.1] - 2026-12-24

### Changed

- README marks the New Game button as done
- The release skill updates the README before a release, only when the change makes it wrong

## [0.10.0] - 2026-12-24

### Added

- New Game button above the board

### Changed

- The page is exactly as tall as the visible screen, with the board fitted under the button

### Fixed

- The game no longer waits forever when the engine crashes or stops answering: the search fails after at most 30 seconds (the error is only logged so far)

## [0.9.2] - 2026-12-23

### Fixed

- A move clicked while the computer's piece is still sliding no longer clears your selection
- The computer's first move uses the set level even if you move before the engine has loaded

## [0.9.1] - 2026-12-21

### Changed

- README describes the computer opponent, the new folders and the bundled Stockfish.js licence; the CI notes are shorter

## [0.9.0] - 2026-12-21

### Added

- Computer opponent: you play white against Stockfish at a fixed level (skill 10, 400 ms per move)
- Stockfish.js 19 (lite, single-threaded) bundled in `public/engine/` with its GPL licence and a notice
- `Engine`, a singleton wrapper around the engine worker; searches run one at a time and a worker that fails to load is reported instead of hanging
- `parseBestMove` and `EnginePlayer`, which plug the engine into `Match` like any other player
- `GameState.fen()`, and `GameState.move` and `Match` accept a promotion piece (the engine can under-promote)
- Tests for the engine (with a fake worker), the UCI parser, `EnginePlayer` and promotion

### Changed

- Clicks are ignored while it is the computer's turn

## [0.8.0] - 2026-12-20

### Added

- `Match` class that runs a game between two players (ask the side to move, apply the move, wait for the animation, repeat); stops cleanly and ignores late replies
- `HumanPlayer`, which hands a move from the board clicks to the match
- Tests for `Match` and `HumanPlayer`

### Changed

- The board scene plays through a `Match` with two human players; clicks during a slide are ignored because no move is requested then
- README rewritten; the release skill documents who is the author of a commit

## [0.7.0] - 2026-12-19

### Added

- Moved pieces slide to their new square; in castling the rook slides with the king
- `castlingRook` helper with tests

### Changed

- Config: `animation.names` replaced by `animations.move` with the slide duration

## [0.6.1] - 2026-12-18

### Added

- Prettier (single quotes, semicolons, 100 columns) with `npm run format` and `npm run format:check`
- CI and the deploy workflow fail on unformatted code
- Zed project settings and tasks (dev server, test, check, build)

### Changed

- All code formatted with Prettier; the formatting commit is listed in `.git-blame-ignore-revs` so git blame skips it

## [0.6.0] - 2026-12-17

### Added

- Selection highlight: tint on legal target squares and a border around the selected square (colour, alpha and width in config).

### Changed

- All board pixel geometry moved to board.ts; pieces are built by a piece factory; board config regrouped (squares, hints).

### Fixed

- Status text is hidden again after a reset.

## [0.5.1] - 2026-12-16

### Fixed

- The result text was empty at the end of the game

## [0.5.0] - 2026-12-16

### Added

- The result text names the winner on checkmate; result strings come from the locale file
- Locale strings support {placeholders}

### Fixed

- Pieces can no longer be selected after the game ends
- Clicks use world coordinates, so they stay correct when the camera moves

## [0.4.1] - 2026-12-13

### Changed

- The deploy workflow runs the type check before tests and build
- Board size is fixed at 8 (derived from the file letters) and is no longer a config setting
- Locale strings are bundled with the app instead of fetched at runtime

### Added

- Tests for the pixel and square conversion

### Removed

- A test that only checked chess.js itself

## [0.4.0] - 2026-12-13

### Added

- Result text in the middle of the board when the game ends (checkmate, stalemate, draw)

### Fixed

- The result text is one object that shows and hides, so it no longer stacks up or stays after a drawn position continues

## [0.3.1] - 2026-12-12

### Changed

- Game logic moved into a GameState module over chess.js; square-name helpers separated from pixel conversion

### Added

- Unit tests for game state and notation
- CI on pull requests: type check, tests and build

## [0.3.0] - 2026-12-12

### Added

- Dots on every legal target square when a piece is selected

### Changed

- Square and pixel conversion moved into `src/game/board.ts`

## [0.2.1] - 2026-12-11

### Fixed

- Board bounds and rank numbers derived from the board size in config
- Only pieces of the side to move can be selected; clicking the selected piece again deselects it

## [0.2.0] - 2026-12-10

### Added

- Click a piece, then a target square, to make a legal move (pawns promote to a queen)
- Piece letters on the placeholder pieces

## [0.1.0] - 2026-12-09

### Added

- Project scaffold: Vite, Svelte, TypeScript, Phaser, chess.js, Vitest, GitHub Pages deploy
- Project-local Phaser and Svelte agent skills
- 8×8 board drawn in Phaser, scaled to fit the window
- Placeholder pieces for the starting position from chess.js

[Unreleased]: https://github.com/v1kyc/wizard-chess/compare/v0.13.1...HEAD
[0.13.1]: https://github.com/v1kyc/wizard-chess/compare/v0.13.0...v0.13.1
[0.13.0]: https://github.com/v1kyc/wizard-chess/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/v1kyc/wizard-chess/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/v1kyc/wizard-chess/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/v1kyc/wizard-chess/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/v1kyc/wizard-chess/compare/v0.9.2...v0.10.0
[0.9.2]: https://github.com/v1kyc/wizard-chess/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/v1kyc/wizard-chess/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/v1kyc/wizard-chess/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/v1kyc/wizard-chess/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/v1kyc/wizard-chess/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/v1kyc/wizard-chess/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/v1kyc/wizard-chess/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/v1kyc/wizard-chess/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/v1kyc/wizard-chess/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/v1kyc/wizard-chess/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/v1kyc/wizard-chess/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/v1kyc/wizard-chess/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/v1kyc/wizard-chess/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/v1kyc/wizard-chess/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/v1kyc/wizard-chess/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/v1kyc/wizard-chess/releases/tag/v0.1.0