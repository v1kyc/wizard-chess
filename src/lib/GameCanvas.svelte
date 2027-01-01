<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import Phaser from 'phaser';
  import { BoardScene } from '../game/scenes/BoardScene';
  import { boardSize } from '../game/board';
  import { t, loadLocale } from './i18n';
  import { config } from '../config';
  import type { Options } from './options';
  import { stringToColor } from './helpers';

  let { options, onexit }: { options: Options; onexit: () => void } = $props();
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
    game.events.on('game-error', () => (failed = true));
  });

  onDestroy(() => {
    game?.destroy(true);
    game = null;
  });

  let failed = $state(false);

  const locale = loadLocale(config.locale.default);
  const nameString = $derived(t(locale, config.ai.levels[options.level].key));

  function reset() {
    failed = false;
    game?.scene.getScene('BoardScene').scene.restart();
  }
</script>

<div class="layout">
  <div bind:this={canvasDiv} class="board"></div>
  <aside>
    <section>
      <img
        src="https://placehold.co/256x256/{stringToColor(
          nameString,
        )}/white?text={encodeURIComponent(nameString)}"
        alt={nameString}
        width="256"
        height="256"
      />
      <i>{nameString}</i>
      {#if failed}
        <p role="alert">{t(locale, 'game.error')}</p>
      {/if}
    </section>
    <section class="menu">
      <button onclick={reset}>{t(locale, 'game.reset')}</button>
      <button onclick={onexit}>{t(locale, 'game.new')}</button>
    </section>
  </aside>
</div>

<style>
  .layout {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 2rem;

    width: 100%;
    height: 100%;
  }
  .board {
    height: 90%;
    aspect-ratio: 1;
    min-width: 0;
  }
  /* an inline canvas leaves a gap below it, which makes the page scroll */
  .board :global(canvas) {
    display: block;
  }
  aside {
    width: 16rem;
    height: 90%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  section {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1rem;
    border: 2px solid #666;
    border-radius: 2px;
  }
  .menu {
    flex-direction: row;
  }
  img {
    max-width: 100%;
    height: auto;
  }
  @media (orientation: portrait) {
    .layout {
      flex-direction: column;
    }
    .board {
      height: auto;
      width: 95%;
    }
    aside {
      width: 95%;
      height: auto;
      flex-direction: row;
      justify-content: center;
      gap: 1rem;
    }
    img {
      width: 6rem;
    }
  }
</style>
