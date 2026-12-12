import { defineConfig } from 'vite';

// Relative base: the app uses hash routing, so it works at the
// GitHub Pages path (/quiz-ia/) as well as at the dev server root.
export default defineConfig({
  base: './',
  test: {
    include: ['src/**/*.test.js'],
  },
});
