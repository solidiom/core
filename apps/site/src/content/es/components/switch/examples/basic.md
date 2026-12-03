---
contentSchemaVersion: 1
title: Basic switch
description: Switch component with controlled and uncontrolled examples.
keywords: [switch, toggle, form, input, primitive]
locale: es
maturity: draft
product: Switch
productLayer: component
status: draft
package: "@solidiom/recipes-css"
recipe: "switch"
section: examples
exampleId: switch-component-basic
source:
  path: apps/site/src/components/SwitchExample.tsx
  export: SwitchExample
  language: tsx
runnable: true
translationSourceHash: "dc447bd42139a512ac6811b61eff2679c675de53d8b1e3be2e09b5eb93e98243"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Switch es un wrapper de receta con estilos sobre el primitivo `@solidiom/switch`. Proporciona un control de alternancia con estados encendido/apagado, soporte de teclado (Space y Enter) y accesibilidad para lector de pantalla.

```tsx
import { StyledSwitch } from "@solidiom/recipes-css"
import * as Switch from "@solidiom/switch"

;<StyledSwitch>
  <Switch.Box />
  <Switch.Label>Enable notifications</Switch.Label>
</StyledSwitch>
```

## Switch controlado

Usa el modo controlado cuando el estado marcado es gestionado por el estado del componente padre.

```tsx
import { createSignal } from "solid-js"
import { StyledSwitch } from "@solidiom/recipes-css"
import * as Switch from "@solidiom/switch"

export function ControlledSwitch() {
  const [checked, setChecked] = createSignal(false)

  return (
    <StyledSwitch checked={checked()} onCheckedChange={setChecked}>
      <Switch.Box />
      <Switch.Label>Dark mode</Switch.Label>
    </StyledSwitch>
  )
}
```
