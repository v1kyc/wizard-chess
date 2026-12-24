<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import Phaser from 'phaser';
  import { BoardScene } from '../game/scenes/BoardScene';
  import { boardSize } from '../game/board';
  import { t, loadLocale } from './i18n';
  import { config } from '../config';
  import type { Options } from './options';

  let { options }: { options: Options } = $props();
  let canvasDiv: HTMLDivElement;
  let game: Phaser.Game | null = null;

  onMount(() => {
    const { width, height } = boardSize();

    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: canvasDiv,
      width,
      height,
      scene: [BoardScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      callbacks: {
        preBoot: (game) => game.registry.set('options', options),
      },
    });
  });

  onDestroy(() => {
    game?.destroy(true);
    game = null;
  });

  const locale = loadLocale(config.locale.default);

  function newGame() {
    game?.scene.getScene('BoardScene').scene.restart();
  }
</script>

<button onclick={newGame}>{t(locale, 'game.new')}</button>
<div bind:this={canvasDiv}></div>

<style>
  div {
    width: 100%;
    flex: 1;
    min-height: 0;
  }
  /* an inline canvas leaves a gap below it, which makes the page scroll */
  div :global(canvas) {
    display: block;
  }
</style>
