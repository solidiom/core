import { defineConfig } from "vitest/config"
import solidPlugin from "@solidjs/vite-plugin"

export default defineConfig({
  plugins: [solidPlugin({ refresh: false })],
  test: {
    include: ["**/*.test.ts"],
    setupFiles: [],
    environment: "node",
  },
})
