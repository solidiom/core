---
contentSchemaVersion: 1
title: Basic toolbar
description: Toolbar component with action buttons, toggle buttons, and separators.
keywords: [toolbar, actions, toggle, separator, component]
locale: es
maturity: draft
product: Toolbar
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "toolbar"
section: examples
exampleId: toolbar-component-basic
source:
  path: apps/site/src/components/ToolbarExample.tsx
  export: ToolbarExample
  language: tsx
runnable: true
translationSourceHash: "e1444e6429d80faae7e3aa1fec43db6d79c43bef4f46d4e73ef3ed490320924c"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

The Toolbar component provides a container for grouping action buttons, toggle buttons, and separators.

```tsx
import { StyledToolbar } from "@solidiom/recipes-css"
import * as Toolbar from "@solidiom/toolbar"

;<StyledToolbar>
  <Toolbar.Button>Cut</Toolbar.Button>
  <Toolbar.Button>Copy</Toolbar.Button>
  <Toolbar.Button>Paste</Toolbar.Button>
  <Toolbar.Separator />
  <Toolbar.ToggleGroup type="single">
    <Toolbar.ToggleItem pressed={false}>Bold</Toolbar.ToggleItem>
    <Toolbar.ToggleItem pressed={false}>Italic</Toolbar.ToggleItem>
  </Toolbar.ToggleGroup>
</StyledToolbar>
```
