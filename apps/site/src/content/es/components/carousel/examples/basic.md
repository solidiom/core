---
contentSchemaVersion: 1
title: Carrusel básico
description: Contenedor desplazable para mostrar contenido en un área de visualización fija.
keywords: [carousel, slider, viewport, scroll, gallery]
locale: es
maturity: draft
product: Carousel
productLayer: component
status: draft
package: "@solidiom/carousel"
section: examples
exampleId: carousel-component-basic
source:
  path: apps/site/src/components/CarouselExample.tsx
  export: CarouselExample
  language: tsx
  runnable: true
translationSourceHash: "48f2e409f0a5858163ff18740a8afdad5494f2a85b69ade9ced0f0533078492e"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Carousel proporciona un contenedor desplazable para mostrar contenido en un área de visualización fija.

```tsx
import * as Carousel from "@solidiom/carousel"

;<Carousel.Root
  physics={Carousel.simpleSnapPhysics}
  geometry={{ slideCount: 4, slideWidth: 200, gap: 16, containerWidth: 500 }}
>
  <Carousel.Viewport>
    <Carousel.Slide index={0}>
      <div>Slide 1</div>
    </Carousel.Slide>
    <Carousel.Slide index={1}>
      <div>Slide 2</div>
    </Carousel.Slide>
    <Carousel.Slide index={2}>
      <div>Slide 3</div>
    </Carousel.Slide>
  </Carousel.Viewport>
  <Carousel.PrevButton />
  <Carousel.NextButton />
</Carousel.Root>
```
