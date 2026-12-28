<script lang="ts">
  import GameCanvas from './lib/GameCanvas.svelte';
  import StartMenu from './lib/StartMenu.svelte';
  import { type Options } from './lib/options';
  let options = $state<Options | null>(null);
</script>

<main>
  {#if options}
    <GameCanvas {options} onexit={() => (options = null)} />
  {:else}
    <StartMenu onstart={(choice) => (options = choice)} />
  {/if}
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 100dvh;
    margin: 0;
  }
</style>
