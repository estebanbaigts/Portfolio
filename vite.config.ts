/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build can be served from any sub-path (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    // Yumi's renderer (src/vendor/yumi) imports Remotion for a film wrapper we never use.
    alias: { remotion: '/src/vendor/remotion.ts' },
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // three.js and R3F stay out of the first paint: they load behind the
        // loader, while the page content is already readable.
        manualChunks(id) {
          if (id.includes('vite/preload-helper')) return 'react';
          if (/node_modules\/(react|react-dom|scheduler|zustand|use-sync-external-store)\//.test(id)) return 'react';
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('node_modules/@react-three/') || id.includes('node_modules/three-stdlib/')) return 'r3f';
          if (id.includes('node_modules/gsap/') || id.includes('node_modules/lenis/')) return 'motion';
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
});
