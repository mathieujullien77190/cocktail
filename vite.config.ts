import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { rolldownOptions: { input: ['index.html', 'commande.html', 'hote.html', 'journal.html'] } },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    css: false,
    // Une ligne sans test fait échouer `npm test`, donc la mise en ligne.
    coverage: { include: ['src/**/*.{ts,tsx}'], exclude: ['src/**/types.ts', 'src/types/**'], reporter: ['text'], thresholds: { 100: true } },
  },
})
