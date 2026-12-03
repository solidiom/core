---
contentSchemaVersion: 1
title: Skeleton básico
description: Componente de marcador de posición de carga con variantes de texto, circular y rectangular.
keywords: [skeleton, loading, placeholder, shimmer]
locale: es
maturity: draft
product: Skeleton
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "skeleton"
section: examples
exampleId: skeleton-component-basic
source:
  path: apps/site/src/components/SkeletonExample.tsx
  export: SkeletonExample
  language: tsx
runnable: true
translationSourceHash: "4a115b43976320d3505523f303d72843805d372fd07672c5bd6973c143377f65"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Skeleton proporciona elementos de marcador de posición que imitan la forma del contenido mientras se carga.

```tsx
import * as Skeleton from "@solidiom/skeleton"

;<Skeleton.Root variant="text" width="200" />
```

## Variante circular

```tsx
import * as Skeleton from "@solidiom/skeleton"

;<Skeleton.Root variant="circular" width="48" height="48" />
```
