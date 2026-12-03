---
contentSchemaVersion: 1
title: Selector de fecha básico
description: Componente de selector de fecha con campo de texto y superposición de calendario.
keywords: [date-picker, calendar, date, form]
locale: es
maturity: draft
product: Date Picker
productLayer: component
status: draft
package: "@solidiom/date-picker"
section: examples
exampleId: date-picker-component-basic
source:
  path: apps/site/src/components/DatePickerExample.tsx
  export: DatePickerExample
  language: tsx
runnable: true
translationSourceHash: "1e339320f9349fefb1d63f786c75b3718c82edb69dca326acb31bba7f074f920"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Date Picker combina un campo de texto con una superposición de calendario para seleccionar fechas.

```tsx
import * as DatePicker from "@solidiom/date-picker"

;<DatePicker.Root>
  <DatePicker.Input placeholder="Seleccione una fecha" />
  <DatePicker.Trigger>
    <button type="button">📅</button>
  </DatePicker.Trigger>
  <DatePicker.Content>
    <DatePicker.Calendar>
      <DatePicker.Header />
      <DatePicker.Grid>
        {(weeks) =>
          weeks().map((week, wi) => (
            <tr key={wi}>
              {week.map((day) => (
                <DatePicker.Cell day={day} />
              ))}
            </tr>
          ))
        }
      </DatePicker.Grid>
    </DatePicker.Calendar>
  </DatePicker.Content>
</DatePicker.Root>
```
