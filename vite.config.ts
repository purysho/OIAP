import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Both the web build (served from `/OAIP/` on GitHub Pages or `/` locally) and
// the desktop build (loaded through the private `oaip://bundle/` scheme) use a
// relative base, so the same assets resolve in either host.
export default defineConfig(({ mode }) => {
  const desktop = mode === 'desktop';
  return {
    base: './',
    plugins: [react()],
    define: {
      __DESKTOP__: JSON.stringify(desktop)
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true
    }
  };
});
