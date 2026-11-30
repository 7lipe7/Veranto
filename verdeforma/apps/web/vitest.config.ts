import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    include: ['src/**/*.{test,spec}.?(c|m)[jt]s?(x)', 'api/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
    globals: true,
  },
})
