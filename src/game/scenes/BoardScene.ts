import Phaser from "phaser";
import { config } from "../../config";
import { Chess } from "../../chess";

export class BoardScene extends Phaser.Scene {
  chessGame = new Chess();

  constructor() {
    super("BoardScene");
  }

  create(): void {
    // BOARD
    const { squareSize, squareNum, bgColor, lightSquare, darkSquare } =
      config.board;
    this.cameras.main.setBackgroundColor(bgColor);

    for (let row = 0; row < squareNum; row++) {
      for (let col = 0; col < squareNum; col++) {
        const x = col * squareSize;
        const y = row * squareSize;
        const color = (row + col) % 2 === 0 ? lightSquare : darkSquare;
        this.add.rectangle(x, y, squareSize, squareSize, color).setOrigin(0);
      }
    }
    // FIGURES
    const chessBoard = this.chessGame.board();

    for (let row = 0; row < chessBoard.length; row++) {
      for (let col = 0; col < chessBoard[row].length; col++) {
        const x = col * squareSize + squareSize / 2;
        const y = row * squareSize + squareSize / 2;
        const piece = chessBoard[row][col];
        const color = piece?.color === "w" ? lightSquare : darkSquare;

        if (piece) {
          this.add
            .circle(x, y, squareSize * 0.3, color)
            .setStrokeStyle(
              squareSize * 0.04,
              color ^ lightSquare ^ darkSquare,
            );
        }
      }
    }
  }
}
