---
contentSchemaVersion: 1
title: Campo básico
description: Campo de formulario con etiqueta, control, descripción y estilos de estado de error.
keywords: [field, form, label, validation, error, styled]
locale: es
maturity: draft
product: Field
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "field"
section: examples
exampleId: field-component-basic
source:
  path: apps/site/src/components/FieldExample.tsx
  export: FieldExample
  language: tsx
  runnable: true
translationSourceHash: "2063338b6e0d015b3b5695e8d59fc22ee9743d5f772f3915ad23819dcabd1de9"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Field envuelve un control de formulario con una etiqueta, descripción y mensaje de validación para campos de formulario accesibles.

```tsx
import { StyledField } from "@solidiom/recipes-css"
import * as Field from "@solidiom/field"

;<StyledField required>
  <Field.Label>Email</Field.Label>
  <Field.Description>Nunca compartiremos su email.</Field.Description>
  <Field.Control>
    {(cp) => <input type="email" {...cp()} placeholder="usted@ejemplo.com" />}
  </Field.Control>
</StyledField>
```
