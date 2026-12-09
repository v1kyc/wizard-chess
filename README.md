# Wizard Chess

2D chess game with film-style animated captures; original art.

## Stack

- Phaser
- Svelte
- TypeScript
- Vite
- chess.js
- Stockfish (planned)

## Scripts

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run preview` — preview production build
- `npm run test` — run tests
- `npm run check` — type-check

## Folder Layout

```
src/
  config.ts           # all tunables
  locales/en.json     # UI strings
  lib/
    i18n.ts           # tiny locale loader
    GameCanvas.svelte # Phaser canvas wrapper
  game/
    scenes/BoardScene.ts  # empty Phaser scene
  chess/index.ts      # re-exports Chess from chess.js
public/assets/
  sprites/.gitkeep
  board/.gitkeep
tests/chess.test.ts   # sanity test
```

## License

GPL-3.0-or-later — see LICENSE.