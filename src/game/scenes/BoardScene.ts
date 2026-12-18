import Phaser from 'phaser';
import { config } from '../../config';
import { GameState, isLightSquare, squares, type Square } from '../../chess';
import { boardCentre, pieceSlot, squareCorners, xyToSquare } from '../board';
import { createPiece } from '../pieces';
import { t, loadLocale } from '../../lib/i18n';

export class BoardScene extends Phaser.Scene {
  gameState!: GameState;
  pieces!: Phaser.GameObjects.Container;
  hints!: Phaser.GameObjects.Graphics;
  selected: Square | null = null;

  locale!: ReturnType<typeof loadLocale>;
  statusText!: Phaser.GameObjects.Text;

  constructor() {
    super('BoardScene');
  }

  create(): void {
    this.gameState = new GameState();
    this.selected = null;

    this.locale = loadLocale(config.locale.default);

    // BOARD
    const { bgColour } = config.board;
    const { light, dark } = config.board.squares;
    this.cameras.main.setBackgroundColor(bgColour);

    const board = this.add.graphics();
    squares.forEach((square) => {
      board.fillStyle(isLightSquare(square) ? light : dark);
      board.fillPoints(this.squareToPoints(square), true);
    });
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
      if (this.gameState.isOver()) return;
      const square = xyToSquare(pointer.worldX, pointer.worldY);
      if (!square) return;
      const from = this.selected;

      if (from && this.gameState.move(from, square)) {
        this.setSelected(null);
        this.drawPieces();
        this.drawStatus();
      } else if (square !== from && this.gameState.canSelect(square)) {
        this.setSelected(square);
      } else {
        this.setSelected(null);
      }
    });
  }
  setSelected(square: Square | null): void {
    this.selected = square;
    this.drawHints();
  }
  private squareToPoints(square: Square): Phaser.Math.Vector2[] {
    const corners = squareCorners(square);
    return corners.map((corner) => new Phaser.Math.Vector2(corner.x, corner.y));
  }
  drawPieces(): void {
    // FIGURES
    const chessBoard = this.gameState.board();
    this.pieces.removeAll(true);

    chessBoard.flat().forEach((piece) => {
      if (!piece) return;
      this.pieces.add(createPiece(this, piece, pieceSlot(piece.square)));
    });
  }
  drawHints(): void {
    this.hints.clear();
    if (!this.selected) return;
    const hintCfg = config.board.hints;
    this.hints.fillStyle(hintCfg.colour, hintCfg.alpha);
    this.gameState.legalTargets(this.selected).forEach((square) => {
      this.hints.fillPoints(this.squareToPoints(square), true);
    });
    this.hints.lineStyle(hintCfg.border, hintCfg.colour);
    this.hints.strokePoints(this.squareToPoints(this.selected), true);
  }
  drawStatus(): void {
    this.statusText.setVisible(false);
    if (!this.gameState.isOver()) return;
    const winner = this.gameState.turn() === 'w' ? 'black' : 'white';
    this.statusText
      .setText(
        t(this.locale, this.gameState.status(), {
          winner: t(this.locale, winner),
        }),
      )
      .setVisible(true);
  }
}
