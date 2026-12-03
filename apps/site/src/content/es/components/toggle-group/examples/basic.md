---
contentSchemaVersion: 1
title: Basic toggle group
description: Toggle group component where one or more toggle buttons can be selected at a time.
keywords: [toggle-group, toggle, button, group, selection, component]
locale: es
maturity: draft
product: ToggleGroup
productLayer: component
status: draft
package: "@solidiom/toggle-group"
section: examples
exampleId: toggle-group-component-basic
source:
  path: apps/site/src/components/ToggleGroupExample.tsx
  export: ToggleGroupExample
  language: tsx
runnable: true
translationSourceHash: "99d4c794674cebebb3f52944f006b33dc2c25854e2f7ed08841208af27347d42"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

The Toggle Group component provides a set of toggle buttons where one or more can be selected at a time.

```tsx
import * as ToggleGroup from "@solidiom/toggle-group"

;<ToggleGroup.Root type="single" defaultValue={["bold"]}>
  <ToggleGroup.Item value="normal">Normal</ToggleGroup.Item>
  <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
  <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
</ToggleGroup.Root>
```
