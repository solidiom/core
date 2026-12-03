---
"@solidiom/accordion": minor
"@solidiom/alert-dialog": minor
"@solidiom/alert": minor
"@solidiom/app-shell": minor
"@solidiom/aspect-ratio": minor
"@solidiom/attachment": minor
"@solidiom/avatar-group": minor
"@solidiom/avatar": minor
"@solidiom/badge": minor
"@solidiom/banner": minor
"@solidiom/breadcrumb": minor
"@solidiom/button": minor
"@solidiom/calendar": minor
"@solidiom/card": minor
"@solidiom/carousel": minor
"@solidiom/chart": minor
"@solidiom/chat-composer": minor
"@solidiom/chat-layout": minor
"@solidiom/chat-message-metadata": minor
"@solidiom/chat-message": minor
"@solidiom/chat-system-message": minor
"@solidiom/chat-tool-calls": minor
"@solidiom/checkbox": minor
"@solidiom/code-block": minor
"@solidiom/collapsible": minor
"@solidiom/combobox": minor
"@solidiom/command-palette": minor
"@solidiom/context-menu": minor
"@solidiom/data-table": minor
"@solidiom/date-picker": minor
"@solidiom/date-range-input": minor
"@solidiom/dialog": minor
"@solidiom/direction": minor
"@solidiom/drawer": minor
"@solidiom/empty-state": minor
"@solidiom/field": minor
"@solidiom/file-input": minor
"@solidiom/grid": minor
"@solidiom/hover-card": minor
"@solidiom/input-group": minor
"@solidiom/input-otp": minor
"@solidiom/input": minor
"@solidiom/kbd": minor
"@solidiom/label": minor
"@solidiom/lightbox": minor
"@solidiom/link": minor
"@solidiom/listbox": minor
"@solidiom/mega-menu": minor
"@solidiom/menu": minor
"@solidiom/menubar": minor
"@solidiom/message-scroller": minor
"@solidiom/meter": minor
"@solidiom/multi-selector": minor
"@solidiom/navigation-menu": minor
"@solidiom/number-input": minor
"@solidiom/pagination": minor
"@solidiom/popover": minor
"@solidiom/primitives": minor
"@solidiom/progress": minor
"@solidiom/questionnaire": minor
"@solidiom/radio-group": minor
"@solidiom/recipes-css": minor
"@solidiom/recipes-tailwind": minor
"@solidiom/recipes-unocss": minor
"@solidiom/resizable-panels": minor
"@solidiom/runtime": minor
"@solidiom/scroll-area": minor
"@solidiom/segmented-control": minor
"@solidiom/select": minor
"@solidiom/separator": minor
"@solidiom/sheet": minor
"@solidiom/sidebar": minor
"@solidiom/skeleton": minor
"@solidiom/slider": minor
"@solidiom/spinner": minor
"@solidiom/stack": minor
"@solidiom/status-dot": minor
"@solidiom/switch": minor
"@solidiom/table": minor
"@solidiom/tabs": minor
"@solidiom/textarea": minor
"@solidiom/time-input": minor
"@solidiom/toast": minor
"@solidiom/toggle-group": minor
"@solidiom/toggle": minor
"@solidiom/tokenizer": minor
"@solidiom/toolbar": minor
"@solidiom/tooltip": minor
"@solidiom/tree": minor
"@solidiom/typography": minor
"@solidiom/virtual-list": minor
"@solidiom/visually-hidden": minor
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
