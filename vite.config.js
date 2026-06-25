import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    open: true,
    // Pre-compile the main views on server start so the first load and view
    // switches are already warm — no "compile on first request" stall.
    warmup: {
      clientFiles: [
        './src/main.js',
        './src/App.vue',
        './src/dashboards/grade-4-6/WorldMap.vue',
        './src/shared/Galaxy.vue',
        './src/dashboards/tertiary/TertiaryPath.vue',
        './src/shared/heaven/HeavenBackground.vue',
      ],
    },
  },
  // Pre-bundle every runtime dependency in ONE pass at startup. Otherwise Vite
  // discovers a new dep mid-session (e.g. `ogl` when you first open the galaxy),
  // re-runs the optimizer, and force-reloads the whole page — which feels like
  // the entire dashboard re-loading.
  optimizeDeps: {
    include: ['vue', 'gsap', 'ogl'],
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 700,
  },
})
