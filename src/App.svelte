<script lang="ts">
  import GameCanvas from './lib/GameCanvas.svelte';
</script>

<div id="app">
  <GameCanvas />
</div>

<style>
  #app {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    margin: 0;
  }
</style>
