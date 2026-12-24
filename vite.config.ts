import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps asset paths relative so the built `dist/` folder
// works when hosted from a sub-path (e.g. GitHub Pages) or opened locally.
export default defineConfig({
  plugins: [react()],
  base: './',
});
