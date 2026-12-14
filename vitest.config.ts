import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    env: { NODE_ENV: 'test' },
    // Les tests s'exécutent sur une vraie base (docker compose up -d db + migrations)
    fileParallelism: false,
    testTimeout: 15_000,
  },
})
