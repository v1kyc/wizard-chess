import Phaser from 'phaser'
import { config } from '../../config'

export class BoardScene extends Phaser.Scene {
  constructor() {
    super('BoardScene')
  }

  create(): void {
    const { squareSize } = config.board
    const size = squareSize * 8
    this.cameras.main.setBackgroundColor('#2d2d2d')
    this.add.rectangle(size / 2, size / 2, size, size, 0x1a1a1a)
  }
}