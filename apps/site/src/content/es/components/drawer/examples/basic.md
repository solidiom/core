---
contentSchemaVersion: 1
title: Basic drawer
description: Drawer component with slide-in panel from screen edge.
keywords: [drawer, slide-in, panel, overlay, primitive]
locale: es
maturity: draft
product: Drawer
productLayer: component
status: draft
package: "@solidiom/drawer"
section: examples
exampleId: drawer-component-basic
source:
  path: apps/site/src/components/DrawerExample.tsx
  export: DrawerExample
  language: tsx
  runnable: true
translationSourceHash: "a683bd945c4ee00f5e356625949e642218660a9e348b5c1f77d318f803980077"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Drawer es un panel que se desliza desde el borde de la pantalla.

```tsx
import * as Drawer from "@solidiom/drawer"

;<Drawer.Root>
  <Drawer.Trigger>
    <button type="button">Abrir cajón</button>
  </Drawer.Trigger>
  <Drawer.Backdrop />
  <Drawer.Content>
    <Drawer.Title>Cajón</Drawer.Title>
    <Drawer.Description>Contenido del cajón aquí.</Drawer.Description>
    <Drawer.Close>
      <button type="button">Cerrar</button>
    </Drawer.Close>
  </Drawer.Content>
</Drawer.Root>
```
