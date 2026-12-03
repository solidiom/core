---
contentSchemaVersion: 1
title: Tarjeta básica
description: Componente Card con encabezado, título, descripción, contenido y pie de página.
keywords: [card, container, layout, header, footer, styled]
locale: es
maturity: draft
product: Card
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "card"
section: examples
exampleId: card-component-basic
runnable: true
source:
  path: apps/site/src/components/CardExample.tsx
  export: CardExample
  language: tsx
translationSourceHash: "318f70d8bd68af9ea91747121feae0d6d3b28778b2fcc8818b4987f5039fdf8f"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Card proporciona un envoltorio estilizado alrededor de contenedores de contenido con composición de encabezado, contenido principal y pie de página.

```tsx
import { StyledCard } from "@solidiom/recipes-css"
import * as Card from "@solidiom/card"

;<StyledCard>
  <Card.Header>
    <Card.Title>Comenzar</Card.Title>
    <Card.Description>Todo lo que necesitas saber para empezar.</Card.Description>
  </Card.Header>
  <Card.Content>Comienza a construir tu proyecto hoy.</Card.Content>
  <Card.Footer>Acción del pie de página o metadatos van aquí.</Card.Footer>
</StyledCard>
```

## Tarjeta minimalista

Una tarjeta con solo contenido y sin encabezado ni pie de página.

```tsx
;<StyledCard>
  <Card.Content>Contenido simple de tarjeta sin encabezado ni pie de página.</Card.Content>
</StyledCard>
```

## Tarjeta con solo encabezado

```tsx
;<StyledCard>
  <Card.Header>
    <Card.Title>Título de la Tarjeta</Card.Title>
    <Card.Description>Una breve descripción del contenido de la tarjeta.</Card.Description>
  </Card.Header>
  <Card.Content>El cuerpo principal de la tarjeta va aquí.</Card.Content>
</StyledCard>
```
