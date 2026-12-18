import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/wizard-chess/',
  plugins: [svelte()],
  test: {
    environment: 'node',
  },
});
