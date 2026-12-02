import { defineConfig } from "vitest/config"
import solid from "@solidjs/vite-plugin"

export default defineConfig({
  plugins: [solid({ refresh: false })],
  ssr: {
    // Bundle (do not Node-externalize) the Solid runtime so @solidjs/vite-plugin +
    // the browser export condition pick the client build; vitest 5 externalizes
    // deps by default, which resolves @solidjs/web to its SSR build in jsdom.
    noExternal: ["@solidjs/web", "@solidjs/testing-library", "solid-js"],
  },
  test: {
    include: ["src/textarea.test.tsx"],
    environment: "jsdom",
  },
})
