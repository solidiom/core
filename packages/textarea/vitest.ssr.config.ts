import { defineConfig } from "vitest/config"
import solid from "@solidjs/vite-plugin"

export default defineConfig({
  plugins: [solid({ refresh: false })],
  resolve: {
    conditions: ["node"],
  },
  test: {
    include: ["src/textarea.ssr.test.tsx"],
    environment: "node",
  },
})
