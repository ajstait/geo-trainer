import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // relative paths, so the built site works from any folder (e.g. GitHub Pages)
  test: { environment: 'jsdom' },
});
