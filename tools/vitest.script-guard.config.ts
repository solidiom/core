import { defineConfig } from "vitest/config"

/**
 * Node-only config for the script guard (`tools/solid2-stable-transition.test.ts`).
 *
 * The root `vitest.config.ts` loads the Solid Vite plugin, which is not installed
 * until PR 1's `pnpm install` lands — and this guard is what makes that install
 * safe to run. Keeping it on a plugin-free config means it also runs on a fresh
 * checkout before any install, which is exactly when its answers matter.
 */
export default defineConfig({
  test: {
    include: ["tools/solid2-stable-transition.test.ts"],
    environment: "node",
    testTimeout: 180_000,
    hookTimeout: 180_000,
  },
})
