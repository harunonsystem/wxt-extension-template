import { defineConfig } from 'vitest/config'
import { WxtVitest } from 'wxt/testing/vitest-plugin'

export default defineConfig({
  plugins: [WxtVitest()],
  test: {
    globals: true,
    exclude: ['e2e/**', '**/node_modules/**'],
  },
})