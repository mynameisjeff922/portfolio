import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // the lazily-loaded 3D gallery chunk is mostly Three.js
    chunkSizeWarningLimit: 600,
  },
});
