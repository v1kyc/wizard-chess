<script lang="ts">
  import { config } from '../config';
  import { t, loadLocale } from './i18n';
  import { type Color } from '../chess';
  import { type Options } from './options';

  let { onstart }: { onstart: (options: Options) => void } = $props();

  const locale = loadLocale(config.locale.default);

  let side = $state<Color>('w');
  let level = $state(2);
</script>

<fieldset>
  <legend>{t(locale, 'menu.side')}</legend>
  <label>
    <input type="radio" bind:group={side} value="w" />
    {t(locale, 'color.white')}
  </label>
  <label>
    <input type="radio" bind:group={side} value="b" />
    {t(locale, 'color.black')}
  </label>
</fieldset>

<fieldset>
  <legend>{t(locale, 'menu.difficulty')}</legend>
  {#each config.ai.levels as lvl, i}
    <label>
      <input type="radio" bind:group={level} value={i} />
      {t(locale, lvl.key)}
    </label>
  {/each}
</fieldset>

<button onclick={() => onstart({ side, level })}>{t(locale, 'game.new')}</button>

<style>
</style>
