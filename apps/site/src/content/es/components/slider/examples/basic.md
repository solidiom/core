---
contentSchemaVersion: 1
title: "Slider – Ejemplo Básico"
description: "Un ejemplo básico del componente Slider para seleccionar un valor de un rango."
keywords: ["slider", "rango", "entrada", "thumb", "pista"]
locale: es
maturity: draft
product: Slider
productLayer: component
status: draft
package: "@solidiom/slider"
section: examples
exampleId: slider-component-basic
source:
  path: apps/site/src/components/SliderExample.tsx
  export: SliderExample
  language: tsx
runnable: true
translationSourceHash: "47dd2f5c8ca78406a7b945c2263a5fd0f3e693245b6f7e7041d48c49b671665f"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Slider permite a los usuarios seleccionar un valor de un rango arrastrando un control a lo largo de una pista.

```tsx
import * as Slider from "@solidiom/slider"

;<Slider.Root defaultValue={[50]} min={0} max={100} aria-label="Volumen">
  <Slider.Track>
    <Slider.Range />
    <Slider.Thumb />
  </Slider.Track>
</Slider.Root>
```
