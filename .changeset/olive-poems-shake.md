---
"@solidiom/astrojs-solid-next": major
---

Build the Solid 2 renderer with `@solidjs/vite-plugin@^3.0.1` instead of the `vite-plugin-solid@3.0.0-next.27` prerelease shim. The stable Solid 2 line renamed the plugin, and the old package has no stable 3.x release (`latest` is 2.1.17, the Solid 1 line), so nothing on the stable toolchain can satisfy it.

Two peer ranges are **narrowed** — the one part of this release that removes support rather than adding it:

- `vite`: `^6 || ^7 || ^8` → `^8 || ^9`
- `astro`: `^5 || ^6 || ^7` → `^7`

Both are arithmetic, not preference. `@solidjs/vite-plugin@3.0.1` peers `vite ^8 || ^9`, while `astro@5` depends on `vite ^6` and `astro@6` on `vite ^7` — neither can resolve the plugin's own peer, so the old ranges advertised installs that were never possible. `astro@7` depends on `vite ^8` and resolves cleanly. The README peer table is corrected in the same release and now ships in the tarball (`README.md` added to `files`).

The `solid-js` / `@solidjs/web` peer rows state the exact catalog pin, because that is what pnpm substitutes into a published manifest for a `catalog:` peer.
