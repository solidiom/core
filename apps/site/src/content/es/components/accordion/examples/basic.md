---
contentSchemaVersion: 1
title: Basic accordion
description: Accordion component with single and multiple expandable items.
keywords: [accordion, collapsible, expand, collapse, primitive]
locale: es
maturity: draft
product: Accordion
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "accordion"
section: examples
exampleId: accordion-component-basic
source:
  path: apps/site/src/components/AccordionExample.tsx
  export: AccordionExample
  language: tsx
runnable: true
translationSourceHash: "58763d14fbeb2f4d088f0176ffad877a3e334a45f6e5f394e25f2234e0a45f95"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Accordion es un wrapper de receta con estilos sobre el primitivo `@solidiom/accordion`. Proporciona secciones expandibles con navegación por teclado y comportamiento animado de apertura/cierre.

```tsx
import { StyledAccordion } from "@solidiom/recipes-css"
import * as Accordion from "@solidiom/accordion"

;<StyledAccordion type="single" collapsible>
  <Accordion.Item value="item-1">
    <Accordion.Header>
      <Accordion.Trigger>Section 1</Accordion.Trigger>
    </Accordion.Header>
    <Accordion.Content>Content for section 1.</Accordion.Content>
  </Accordion.Item>
  <Accordion.Item value="item-2">
    <Accordion.Header>
      <Accordion.Trigger>Section 2</Accordion.Trigger>
    </Accordion.Header>
    <Accordion.Content>Content for section 2.</Accordion.Content>
  </Accordion.Item>
</StyledAccordion>
```
