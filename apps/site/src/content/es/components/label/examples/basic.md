---
contentSchemaVersion: 1
title: Etiqueta básica
description: Componente de etiqueta con htmlFor enlazado, estados requeridos y no válidos.
keywords: [label, form, accessibility, field]
locale: es
maturity: draft
product: Label
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "label"
section: examples
exampleId: label-component-basic
source:
  path: apps/site/src/components/LabelExample.tsx
  export: LabelExample
  language: tsx
runnable: true
translationSourceHash: "a7c52d54ada4c3cdd5d17e739ebdd14a63b45f224b95aca9b3833cd895edcf19"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Label proporciona etiquetas accesibles para campos de formulario.

```tsx
import * as Label from "@solidiom/label"
import * as Input from "@solidiom/input"

;<div>
  <Label.Root htmlFor="username" required>
    Username
  </Label.Root>
  <Input.Root id="username" type="text" />
</div>
```
