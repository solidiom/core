---
contentSchemaVersion: 1
title: Basic resizable panels
description: Resizable panels component with draggable split-panel layout.
keywords: [resizable-panels, panel, layout, resize, split, primitive]
locale: es
maturity: draft
product: Resizable Panels
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "resizable-panels"
section: examples
exampleId: resizable-panels-component-basic
source:
  path: apps/site/src/components/ResizablePanelsExample.tsx
  export: ResizablePanelsExample
  language: tsx
  runnable: true
translationSourceHash: "f804b58088bbc9eea6410adb3233ea9c9ac1c5d022948ad1032e0a15517d94ad"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Resizable Panels proporciona un diseño con paneles arrastrables que pueden ser redimensionados por el usuario.

```tsx
import { StyledResizablePanels } from "@solidiom/recipes-css"
import * as ResizablePanels from "@solidiom/resizable-panels"

;<ResizablePanels.PanelGroup direction="horizontal" defaultSizes={[50, 50]}>
  <ResizablePanels.Panel order={0} defaultSize={50}>
    <div>Panel 1</div>
  </ResizablePanels.Panel>
  <ResizablePanels.Handle index={0}>
    <div className="handle" />
  </ResizablePanels.Handle>
  <ResizablePanels.Panel order={1} defaultSize={50}>
    <div>Panel 2</div>
  </ResizablePanels.Panel>
</ResizablePanels.PanelGroup>
```
