<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import Phaser from "phaser";
  import { BoardScene } from "../game/scenes/BoardScene";
  import { config } from "../config";
  import { squareNum } from "../chess";

  let canvasDiv: HTMLDivElement;
  let game: Phaser.Game | null = null;

  onMount(() => {
    const { squareSize } = config.board;
    const size = squareSize * squareNum;

    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: canvasDiv,
      width: size,
      height: size,
      scene: [BoardScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });
  });

  onDestroy(() => {
    game?.destroy(true);
    game = null;
  });
</script>

<div bind:this={canvasDiv}></div>

<style>
  div {
    width: 100vw;
    height: 100vh;
  }
</style>
