---
contentSchemaVersion: 1
title: Área de desplazamiento básica
description: Componente de área de desplazamiento con barras de desplazamiento personalizadas.
keywords: [scroll-area, scroll, scrollbar, overflow, primitive]
locale: es
maturity: draft
product: Scroll Area
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "scroll-area"
section: examples
exampleId: scroll-area-component-basic
source:
  path: apps/site/src/components/ScrollAreaExample.tsx
  export: ScrollAreaExample
  language: tsx
  runnable: true
translationSourceHash: "8ed849b045515fbab3601218366b9bd1cb48782b0a569d56dba49fa0627d98e5"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Scroll Area proporciona un contenedor desplazable con estilos personalizados y una barra de desplazamiento visible.

```tsx
import { StyledScrollArea } from "@solidiom/recipes-css"
import * as ScrollArea from "@solidiom/scroll-area"

;<StyledScrollArea type="always" style={{ height: "200px" }}>
  <ScrollArea.Viewport>
    <p>Contenido desplazable aquí...</p>
  </ScrollArea.Viewport>
  <ScrollArea.Scrollbar orientation="vertical">
    <ScrollArea.Thumb />
  </ScrollArea.Scrollbar>
</StyledScrollArea>
```
