<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import Phaser from 'phaser'
  import { BoardScene } from '../game/scenes/BoardScene'
  import { config } from '../config'

  let canvasDiv: HTMLDivElement
  let game: Phaser.Game | null = null

  onMount(() => {
    const { squareSize } = config.board
    const size = squareSize * 8

    game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: canvasDiv,
      width: size,
      height: size,
      scene: [BoardScene],
      backgroundColor: '#1a1a1a',
      render: {
        antialias: false,
        pixelArt: true,
      },
    })
  })

  onDestroy(() => {
    game?.destroy(true)
    game = null
  })
</script>

<div bind:this={canvasDiv}></div>