import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base ensures assets load properly on any GitHub Pages repository URL
export default defineConfig({
  plugins: [react()],
  base: './',
});
