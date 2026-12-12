import Phaser from "phaser";
import { config } from "../../config";
import { Chess } from "../../chess";
import { type Square } from "chess.js";
import { squareToXY, xyToSquare } from "../board";

export class BoardScene extends Phaser.Scene {
  chessGame = new Chess();
  pieces!: Phaser.GameObjects.Container;
  hints!: Phaser.GameObjects.Graphics;
  selected: Square | null = null;

  constructor() {
    super("BoardScene");
  }

  create(): void {
    // BOARD
    const { squareSize, squareNum, bgColor, lightSquare, darkSquare } = config.board;
    this.cameras.main.setBackgroundColor(bgColor);

    for (let row = 0; row < squareNum; row++) {
      for (let col = 0; col < squareNum; col++) {
        const x = col * squareSize;
        const y = row * squareSize;
        const color = (row + col) % 2 === 0 ? lightSquare : darkSquare;
        this.add.rectangle(x, y, squareSize, squareSize, color).setOrigin(0);
      }
    }
    this.pieces = this.add.container();
    this.hints = this.add.graphics();
    this.hints.alpha = 0.7;
    this.drawPieces();
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      const square = xyToSquare(pointer.x, pointer.y);
      if (!square) return;
      const from = this.selected;
      const legal =
        from && this.chessGame.moves({ square: from, verbose: true }).some((m) => m.to === square);

      if (from && legal) {
        this.chessGame.move({ from, to: square, promotion: "q" });
        this.setSelected(null);
        this.drawPieces();
      } else if (square === from) {
        this.setSelected(null);
      } else if (this.chessGame.get(square)?.color === this.chessGame.turn()) {
        this.setSelected(square);
      } else {
        this.setSelected(null);
      }
    });
  }
  setSelected(square: Square | null): void {
    this.selected = square;
    this.hints.clear();
    this.drawHints();
  }
  drawPieces(): void {
    // FIGURES
    const chessBoard = this.chessGame.board();
    const { squareSize, lightSquare, darkSquare } = config.board;
    this.pieces.removeAll(true);

    for (let row = 0; row < chessBoard.length; row++) {
      for (let col = 0; col < chessBoard[row].length; col++) {
        const x = col * squareSize + squareSize / 2;
        const y = row * squareSize + squareSize / 2;
        const piece = chessBoard[row][col];
        const color = piece?.color === "w" ? lightSquare : darkSquare;
        const contrast = color ^ lightSquare ^ darkSquare;

        if (piece) {
          const circle = this.add
            .circle(x, y, squareSize * 0.3, color)
            .setStrokeStyle(squareSize * 0.04, contrast);
          const label = this.add
            .text(x, y, piece?.type.toUpperCase(), {
              color: `#${contrast.toString(16).padStart(6, "0")}`,
              font: "bold 2.5rem Arial",
            })
            .setOrigin(0.5);
          this.pieces.add([circle, label]);
        }
      }
    }
  }
  drawHints(): void {
    if (!this.selected) return;
    const { squareSize, hint } = config.board;
    const moves = this.chessGame.moves({ square: this.selected, verbose: true });

    moves.forEach((move) => {
      const square = move.to;
      const pos = squareToXY(square);
      this.hints.fillStyle(hint);
      this.hints.fillCircle(pos.x, pos.y, squareSize * 0.2);
    });
  }
}
