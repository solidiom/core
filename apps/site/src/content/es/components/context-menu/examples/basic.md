---
contentSchemaVersion: 1
title: Menú contextual básico
description: Componente de menú contextual para acciones con clic derecho.
keywords: [context-menu, menu, right-click, menuitem]
locale: es
maturity: draft
product: ContextMenu
productLayer: component
status: draft
package: "@solidiom/context-menu"
section: examples
exampleId: context-menu-component-basic
source:
  path: apps/site/src/components/ContextMenuExample.tsx
  export: ContextMenuExample
  language: tsx
runnable: true
translationSourceHash: "a9b2e637d12f340df31f8e427137a6b1f25e48c59f82ee659fbc77875f301577"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Context Menu muestra un menú cuando el usuario hace clic derecho en un elemento.

```tsx
import * as ContextMenu from "@solidiom/context-menu"

;<ContextMenu.Root>
  <ContextMenu.Trigger>
    <div>Right-click here</div>
  </ContextMenu.Trigger>
  <ContextMenu.Content>
    <ContextMenu.Item onSelect={() =>}>Copy</ContextMenu.Item>
    <ContextMenu.Item onSelect={() =>}>Paste</ContextMenu.Item>
    <ContextMenu.Separator />
    <ContextMenu.CheckboxItem checked={false}>Show line numbers</ContextMenu.CheckboxItem>
  </ContextMenu.Content>
</ContextMenu.Root>
```
