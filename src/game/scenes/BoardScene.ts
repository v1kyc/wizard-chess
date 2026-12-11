import Phaser from "phaser";
import { config } from "../../config";
import { Chess } from "../../chess";
import { type Square } from "chess.js";

export class BoardScene extends Phaser.Scene {
  chessGame = new Chess();
  pieces!: Phaser.GameObjects.Container;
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
    this.drawPieces();
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      const col = Math.floor(pointer.x / squareSize);
      const row = Math.floor(pointer.y / squareSize);
      if (col < 0 || col >= squareNum || row < 0 || row >= squareNum) return;

      const square = ("abcdefgh"[col] + (squareNum - row)) as Square;
      const from = this.selected;
      const legal =
        from && this.chessGame.moves({ square: from, verbose: true }).some((m) => m.to === square);

      if (from && legal) {
        this.chessGame.move({ from, to: square, promotion: "q" });
        this.selected = null;
        this.drawPieces();
      } else if (square === from) {
        this.selected = null;
      } else if (this.chessGame.get(square)?.color === this.chessGame.turn()) {
        this.selected = square;
      } else {
        this.selected = null;
      }
    });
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
}
