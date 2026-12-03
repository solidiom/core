import { defineConfig } from "vite"
import solid from "@solidjs/vite-plugin"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [tailwindcss(), solid()],
  build: {
    target: "es2022",
  },
  resolve: {
    dedupe: ["solid-js", "@solidjs/web"],
  },
})
