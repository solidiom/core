---
contentSchemaVersion: 1
title: Calendario básico
description: Cuadrícula interactiva de selección de fechas con navegación por teclado.
keywords: [calendar, date, picker, grid, navigation]
locale: es
maturity: draft
product: Calendar
productLayer: component
status: draft
package: "@solidiom/calendar"
section: examples
exampleId: calendar-component-basic
source:
  path: apps/site/src/components/CalendarExample.tsx
  export: CalendarExample
  language: tsx
  runnable: true
translationSourceHash: "2ee79d3a590999d0c4e8130f76ce12afc749bd094f9632a441864f74b5a487e7"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Calendar proporciona una cuadrícula interactiva de selección de fechas con navegación por teclado.

```tsx
import * as Calendar from "@solidiom/calendar"

;<Calendar.Root>
  <Calendar.Header>
    <Calendar.PrevButton />
    <Calendar.Title />
    <Calendar.NextButton />
  </Calendar.Header>
  <Calendar.Grid>
    {(weeks) =>
      weeks.map((week, wi) => (
        <tr key={wi}>
          {week.map((day) => (
            <Calendar.Cell day={day} />
          ))}
        </tr>
      ))
    }
  </Calendar.Grid>
</Calendar.Root>
```
