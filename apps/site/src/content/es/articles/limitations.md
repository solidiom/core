---
contentSchemaVersion: 1
title: "Limitaciones Conocidas"
description: "Limitaciones actuales de Solidiom GA incluyendo soporte de versión de Solid 2, estabilidad de API, soporte de navegador, cobertura de accesibilidad y funcionalidades diferidas."
keywords:
  [limitaciones, problemas-conocidos, soporte-navegador, accesibilidad, solid-2, estabilidad-api]
locale: es
maturity: draft
product: "Solidiom"
productLayer: article
status: draft
date: "2026-08-07"
authors:
  - solidiom-core
tags: [limitations, solid-2, operations]
translationSourceHash: "cf68d3b49dc6c0efa04ea8e5a0d54485f1f141081e7c00c0f6cb8eb2b7630aac"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

# Limitaciones Conocidas

Esta página documenta las limitaciones actuales de Solidiom GA. Cada limitación incluye su severidad, fase objetivo de resolución y mitigaciones disponibles.

## Soporte de versión de Solid 2

**Severidad:** Baja — **Objetivo:** Fase 4 (v1.0 estable)

Solidiom se construye sobre la línea estable de Solid 2 (`solid-js` / `@solidjs/web` 2.0.4). Solid 2 alcanzó GA, por lo que el riesgo de cascada pre-GA descrito aquí ya no aplica: las versiones menor/parche de Solid son compatibles hacia atrás, y la ventana de soporte de Solidiom sigue un rango estable móvil de 3 versiones probado en la CI nocturna.

**Mitigación:** Para un despliegue fijado, depende de la versión exacta `2.0.x` que validaste. La ventana de soporte (`peerRange` en `tools/solid-matrix.json`) indica qué versiones estables se prueban; permanecer dentro de ella te mantiene cubierto por la CI.

## Estabilidad de la API

**Severidad:** Media — **Objetivo:** Fase 4 (v1.0 estable)

Sin garantías de versionamiento semántico hasta v1.0 estable. La API pública puede cambiar entre lanzamientos en el track 0.x. Los cambios rupturistas se documentarán en el changelog.

**Mitigación:** Fija versiones exactas en producción. Revisa el changelog antes de cada actualización.

## Soporte de Navegadores

**Severidad:** Media

Se requiere Safari 17.2+. WebKit tiene limitaciones conocidas en algunos sistemas. Chromium (Chrome, Edge) y Firefox están totalmente certificados.

| Motor    | Navegadores         | Estado                                             |
| -------- | ------------------- | -------------------------------------------------- |
| Chromium | Chrome, Edge, Brave | Certificado                                        |
| Gecko    | Firefox             | Certificado                                        |
| WebKit   | Safari 17.2+        | Limitado — problemas conocidos en algunos sistemas |

## Cobertura de Accesibilidad

**Severidad:** Baja — **Objetivo:** Fase 4

WCAG 2.2 AA está cumplido. VoiceOver (macOS) es la línea base actual de tecnología de asistencia. La cobertura completa de TA — NVDA, JAWS y TalkBack — está diferida a la Fase 4. Elementos adicionales diferidos incluyen zoom más allá del 200%, contraste AAA, adaptaciones exhaustivas de `prefers-reduced-motion` y patrones de interacción táctil.

## Playground

**Severidad:** Informativa — **Objetivo:** M6

El playground interactivo para explorar primitivas en el navegador aún no está disponible.

## Analítica

**Severidad:** Informativa — **Objetivo:** M6

Las métricas de uso y adopción de componentes aún no están disponibles.

## Boletín

**Severidad:** Informativa — **Objetivo:** M6

El sistema de suscripción al boletín aún no está disponible.

## Optimizaciones en Tiempo de Compilación

**Severidad:** Informativa — **Estado:** Fase 3A, en incubación

Las optimizaciones en tiempo de compilación son experimentales y no están habilitadas por defecto. Sin garantías de rendimiento para las transformaciones. La API de plugin de optimización es inestable.

## Autoría Generativa

**Severidad:** Informativa — **Estado:** Fase 3B, no iniciada

Las características de generación asistida por IA y diseño-a-código están planificadas pero no iniciadas.

## Renderizado del Lado del Servidor

**Severidad:** Baja

El soporte SSR y de hidratación está presente pero no todos los casos límite están cubiertos. El SSR básico funciona para primitivas y componentes. Los desajustes de hidratación pueden ocurrir en escenarios de estado complejos. El SSR por streaming aún no está soportado. El renderizado del lado del cliente es el modo totalmente soportado.
