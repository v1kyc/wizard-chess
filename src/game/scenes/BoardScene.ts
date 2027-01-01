import Phaser from 'phaser';
import { config } from '../../config';
import {
  GameState,
  HumanPlayer,
  Match,
  castlingRook,
  isLightSquare,
  squares,
  type MoveResult,
  type Square,
} from '../../chess';
import { Engine, EnginePlayer } from '../../engine';
import { boardCentre, createBoard } from '../board';
import { createPiece } from '../pieces';
import { t, loadLocale } from '../../lib/i18n';
import { type Options } from '../../lib/options';

export class BoardScene extends Phaser.Scene {
  gameState!: GameState;
  match!: Match;
  human = new HumanPlayer();
  pieces!: Phaser.GameObjects.Container;
  hints!: Phaser.GameObjects.Graphics;
  statusText!: Phaser.GameObjects.Text;
  board!: ReturnType<typeof createBoard>;

  pieceMap = new Map<Square, Phaser.GameObjects.Container>();
  selected: Square | null = null;

  locale!: ReturnType<typeof loadLocale>;

  constructor() {
    super('BoardScene');
  }

  create(): void {
    const options: Options = this.registry.get('options');
    this.board = createBoard(options.side);
    this.human = new HumanPlayer();

    let active = true;
    const onFail = (error: unknown) => {
      console.error(error);
      if (active) this.game.events.emit('game-error');
    };

    const engine = Engine.get();
    const { skill, ms } = config.ai.levels[options.level];
    engine.newGame().catch(onFail);
    engine.setLevel(skill, ms).catch(onFail);
    const computer = new EnginePlayer(engine);
    this.match = new Match(
      options.side === 'w' ? this.human : computer,
      options.side === 'w' ? computer : this.human,
      {
        onMove: (result) => this.animate(result),
        onEnd: () => this.drawStatus(),
        onError: onFail,
      },
    );
    this.gameState = this.match.state;
    const { SHUTDOWN, DESTROY } = Phaser.Scenes.Events;
    const stop = () => {
      this.match.stop();
      this.events.off(SHUTDOWN, stop).off(DESTROY, stop);
      active = false;
    };
    this.events.once(SHUTDOWN, stop).once(DESTROY, stop);
    this.selected = null;

    this.locale = loadLocale(config.locale.default);

    // BOARD
    const { bgColor } = config.board;
    const { light, dark } = config.board.squares;
    this.cameras.main.setBackgroundColor(bgColor);

    const tiles = this.add.graphics();
    squares.forEach((square) => {
      tiles.fillStyle(isLightSquare(square) ? light : dark);
      tiles.fillPoints(this.squareToPoints(square), true);
    });
    this.drawLabels();
    this.hints = this.add.graphics();
    this.pieces = this.add.container();
    const centre = boardCentre();
    this.statusText = this.add
      .text(centre.x, centre.y, '', {
        font: 'bold 5rem Arial',
        color: Phaser.Display.Color.IntegerToColor(light).rgba,
        stroke: Phaser.Display.Color.IntegerToColor(dark).rgba,
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.drawPieces();
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.gameState.isOver() || this.gameState.turn() !== options.side) return;
      const square = this.board.xyToSquare(pointer.worldX, pointer.worldY);
      if (!square) return;
      const from = this.selected;

      if (from && this.gameState.legalTargets(from).includes(square)) {
        if (this.human.submit({ from, to: square })) this.setSelected(null);
      } else if (square !== from && this.gameState.canSelect(square)) {
        this.setSelected(square);
      } else {
        this.setSelected(null);
      }
    });
    this.match.start();
  }
  private animate(result: MoveResult): Promise<void> {
    return new Promise((resolve) => {
      const container = this.pieceMap.get(result.from);
      if (!container) {
        this.drawPieces();
        resolve();
        return;
      }
      this.pieces.bringToTop(container);
      if (result.castling) {
        const rook = castlingRook(result.to);
        const rookContainer = this.pieceMap.get(rook.from);
        if (rookContainer) this.slide(rookContainer, rook.to);
      }
      this.slide(container, result.to, () => {
        this.drawPieces();
        resolve();
      });
    });
  }
  private slide(container: Phaser.GameObjects.Container, to: Square, onComplete?: () => void) {
    const { x, y } = this.board.squareToXY(to);
    this.tweens.add({
      targets: container,
      x,
      y,
      duration: config.animations.move.duration,
      ease: 'Sine.easeInOut',
      onComplete,
    });
  }
  setSelected(square: Square | null): void {
    this.selected = square;
    this.drawHints();
  }
  private drawLabels(): void {
    const { light, dark, size } = config.board.squares;
    const { fontSize, padding } = config.board.labels;
    squares.forEach((square) => {
      const label = this.board.rimLabel(square);
      if (!label) return;
      const corner = this.board.squareCorners(square)[2]; // bottom right
      // the other square colour, so the label stands out
      const color = Phaser.Display.Color.IntegerToColor(isLightSquare(square) ? dark : light).rgba;
      this.add
        .text(corner.x - size * padding, corner.y - size * padding, label, {
          font: `bold ${size * fontSize}px Arial`,
          color,
        })
        .setOrigin(1);
    });
  }
  private squareToPoints(square: Square): Phaser.Math.Vector2[] {
    const corners = this.board.squareCorners(square);
    return corners.map((corner) => new Phaser.Math.Vector2(corner.x, corner.y));
  }
  drawPieces(): void {
    // FIGURES
    const chessBoard = this.gameState.board();
    this.pieces.removeAll(true);
    this.pieceMap.clear();

    chessBoard.flat().forEach((piece) => {
      if (!piece) return;
      const container = createPiece(this, piece, this.board.pieceSlot(piece.square));
      this.pieces.add(container);
      this.pieceMap.set(piece.square, container);
    });
  }
  drawHints(): void {
    this.hints.clear();
    if (!this.selected) return;
    const hintCfg = config.board.hints;
    this.hints.fillStyle(hintCfg.color, hintCfg.alpha);
    this.gameState.legalTargets(this.selected).forEach((square) => {
      this.hints.fillPoints(this.squareToPoints(square), true);
    });
    this.hints.lineStyle(hintCfg.border, hintCfg.color);
    this.hints.strokePoints(this.squareToPoints(this.selected), true);
  }
  drawStatus(): void {
    this.statusText.setVisible(false);
    if (!this.gameState.isOver()) return;
    const winner = this.gameState.turn() === 'w' ? 'black' : 'white';
    this.statusText
      .setText(
        t(this.locale, `game.${this.gameState.status()}`, {
          winner: t(this.locale, `color.${winner}`),
        }),
      )
      .setVisible(true);
  }
}
