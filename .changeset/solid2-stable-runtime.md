---
"@solidiom/accordion": major
"@solidiom/alert-dialog": major
"@solidiom/alert": major
"@solidiom/app-shell": major
"@solidiom/aspect-ratio": major
"@solidiom/attachment": major
"@solidiom/avatar-group": major
"@solidiom/avatar": major
"@solidiom/badge": major
"@solidiom/banner": major
"@solidiom/breadcrumb": major
"@solidiom/button": major
"@solidiom/calendar": major
"@solidiom/card": major
"@solidiom/carousel": major
"@solidiom/chart": major
"@solidiom/chat-composer": major
"@solidiom/chat-layout": major
"@solidiom/chat-message-metadata": major
"@solidiom/chat-message": major
"@solidiom/chat-system-message": major
"@solidiom/chat-tool-calls": major
"@solidiom/checkbox": major
"@solidiom/code-block": major
"@solidiom/collapsible": major
"@solidiom/combobox": major
"@solidiom/command-palette": major
"@solidiom/context-menu": major
"@solidiom/data-table": major
"@solidiom/date-picker": major
"@solidiom/date-range-input": major
"@solidiom/dialog": major
"@solidiom/direction": major
"@solidiom/drawer": major
"@solidiom/empty-state": major
"@solidiom/field": major
"@solidiom/file-input": major
"@solidiom/grid": major
"@solidiom/hover-card": major
"@solidiom/input-group": major
"@solidiom/input-otp": major
"@solidiom/input": major
"@solidiom/kbd": major
"@solidiom/label": major
"@solidiom/lightbox": major
"@solidiom/link": major
"@solidiom/listbox": major
"@solidiom/mega-menu": major
"@solidiom/menu": major
"@solidiom/menubar": major
"@solidiom/message-scroller": major
"@solidiom/meter": major
"@solidiom/multi-selector": major
"@solidiom/navigation-menu": major
"@solidiom/number-input": major
"@solidiom/pagination": major
"@solidiom/popover": major
"@solidiom/primitives": major
"@solidiom/progress": major
"@solidiom/questionnaire": major
"@solidiom/radio-group": major
"@solidiom/recipes-css": major
"@solidiom/recipes-tailwind": major
"@solidiom/recipes-unocss": major
"@solidiom/resizable-panels": major
"@solidiom/runtime": major
"@solidiom/scroll-area": major
"@solidiom/segmented-control": major
"@solidiom/select": major
"@solidiom/separator": major
"@solidiom/sheet": major
"@solidiom/sidebar": major
"@solidiom/skeleton": major
"@solidiom/slider": major
"@solidiom/spinner": major
"@solidiom/stack": major
"@solidiom/status-dot": major
"@solidiom/switch": major
"@solidiom/table": major
"@solidiom/tabs": major
"@solidiom/textarea": major
"@solidiom/time-input": major
"@solidiom/toast": major
"@solidiom/toggle-group": major
"@solidiom/toggle": major
"@solidiom/tokenizer": major
"@solidiom/toolbar": major
"@solidiom/tooltip": major
"@solidiom/tree": major
"@solidiom/typography": major
"@solidiom/virtual-list": major
"@solidiom/visually-hidden": major
---


Solid 2 is stable. The runtime pair (`solid-js`, `@solidjs/web`) and the JSX
plugin (`@solidjs/vite-plugin`) move to stable pins in the pnpm catalog, and
every package's Solid peer now resolves to `solid-js`/`@solidjs/web` **2.0.4**
instead of a `2.0.0-rc.x` prerelease.

Published `peerDependencies` text changes because the peers are `catalog:` and
the catalog is now an exact stable pin: the substituted peer is `2.0.4`, not a
range. The prerelease `babel-preset-solid` dependency is retired (no stable 2.x
exists); the compiler is pulled transitively by `@solidjs/vite-plugin` and is
never pinned or overridden directly. Support window: `2.0.0` / `2.0.2` / `2.0.4`
(`peerRange ^2.0.0`), tested in nightly CI.

Mostly behavior-preserving: the prerelease-to-stable pin move is not an API change.
One fix rides along: `@solidiom/message-scroller` no longer attaches its scroll
anchor from a JSX `ref` callback — Solid 2 stable throws
`[CLEANUP_IN_FORBIDDEN_SCOPE]` for `onCleanup` registered there, so `MessageScroller.Root`
crashed on mount. Attachment now happens in a `createEffect` (owner scope). This was
the single behavior change the stable runtime surfaced across the primitive surface.
`@solidiom/astrojs-solid-next` carries its own changeset (compiler dep rename + peer narrowing).
