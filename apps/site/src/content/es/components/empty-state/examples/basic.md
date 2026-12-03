---
contentSchemaVersion: 1
title: Estado vacío básico
description: Componente de estado vacío con ícono, título, descripción y acción.
keywords: [empty-state, placeholder, feedback, no-results]
locale: es
maturity: draft
product: Empty State
productLayer: component
status: draft
package: "@solidiom/empty-state"
section: examples
exampleId: empty-state-component-basic
source:
  path: apps/site/src/components/EmptyStateExample.tsx
  export: EmptyStateExample
  language: tsx
runnable: true
translationSourceHash: "3e5c87b1fc1f405c39271ac3d97184eeb2292f4ea45c0c1170a72ef55931cbb4"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Empty State proporciona un marcador de posición significativo cuando no hay contenido que mostrar.

```tsx
import * as EmptyState from "@solidiom/empty-state"

;<EmptyState.Root>
  <EmptyState.Icon>🔍</EmptyState.Icon>
  <EmptyState.Title>No results found</EmptyState.Title>
  <EmptyState.Description>Try adjusting your search.</EmptyState.Description>
  <EmptyState.Action>
    <button type="button">Clear filters</button>
  </EmptyState.Action>
</EmptyState.Root>
```
