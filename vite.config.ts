import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/wizard-chess/',
  plugins: [svelte()],
  test: {
    environment: 'node',
  },
})