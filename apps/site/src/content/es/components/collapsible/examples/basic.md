---
contentSchemaVersion: 1
title: "Collapsible – Ejemplo Básico"
description: "Un ejemplo básico del componente Collapsible que alterna la visibilidad del contenido."
keywords: ["collapsible", "acordeón", "alternar", "expandir", "colapsar"]
locale: es
maturity: draft
product: Collapsible
productLayer: component
status: draft
package: "@solidiom/collapsible"
section: examples
exampleId: collapsible-component-basic
source:
  path: apps/site/src/components/CollapsibleExample.tsx
  export: CollapsibleExample
  language: tsx
runnable: true
translationSourceHash: "1880e55d653de09ecb7f218e81d4e5e800e271380c5069574ab098decdfc7b83"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Collapsible gestiona una sección de contenido que puede alternarse entre estados visibles y ocultos.

```tsx
import * as Collapsible from "@solidiom/collapsible"

;<Collapsible.Root>
  <Collapsible.Trigger>Mostrar detalles</Collapsible.Trigger>
  <Collapsible.Content>Contenido colapsable aquí.</Collapsible.Content>
</Collapsible.Root>
```
