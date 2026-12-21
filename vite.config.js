import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build settings for the site (deployed to GitHub Pages by .github/workflows/deploy.yml).
export default defineConfig({
  plugins: [react()],
  // Changes with every build, so browsers fetch art that was updated instead
  // of showing an old copy from their cache.
  define: { __ASSET_VERSION__: JSON.stringify(Date.now().toString(36)) },
  build: {
    // Modern browsers only: smaller output without old-browser workarounds.
    target: 'es2020',
    rollupOptions: {
      output: {
        // React rarely changes, so it gets its own file that browsers can keep
        // cached between site updates.
        manualChunks: { react: ['react', 'react-dom'] },
      },
    },
  },
});
