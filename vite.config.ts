import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5173 },
  build: {
    target: 'chrome149',
    // All routes ship in one entry. There are no module preload links to polyfill.
    modulePreload: { polyfill: false },
  },
});
