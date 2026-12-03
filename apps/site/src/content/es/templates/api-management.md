---
contentSchemaVersion: 1
title: "API Management"
description: "Gestión de APIs con catálogo de endpoints, gestión de claves y analítica de uso."
keywords: [api-management, plantilla, inicio, solid, api, claves, enterprise]
locale: es
maturity: ga
product: "API Management"
productLayer: template
status: published
package: "@solidiom/template-api-management"
stack: vite-solid-router
portfolios: ["enterprise-platform-governance"]
translationSourceHash: "5297174ed61c42c2ad48735d5276cd8074c112c6733385fc5b87ec2c201417db"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

API Management proporciona un punto de partida listo para producción para construir consolas de gateway de APIs con descubrimiento de endpoints, ciclo de vida de claves y analítica.

## Resumen

Esta plantilla crea una aplicación completa de gestión de APIs con un catálogo de endpoints para navegar, buscar y documentar APIs, una interfaz de gestión de claves para crear, rotar y revocar claves API con políticas de alcance, y analítica de uso mostrando volumen de peticiones, percentiles de latencia y tasas de error.

## Stack

- **Framework:** Vite + Solid Router
- **Enrutamiento:** Enrutamiento basado en archivos con Solid Router
- **Renderizado:** Renderizado del lado del cliente
- **Herramienta de construcción:** Vite

## Bloques requeridos

- BLOCK-AUTH-01 (Sign In)
- BLOCK-SHELL-01 (Navigation Layout)
- BLOCK-RESOURCE-01 (Resource List)
- BLOCK-RESOURCE-02 (Resource Detail)
- BLOCK-RESOURCE-03 (Resource Create)

## Estilos

La plantilla se entrega con un perfil de estilo Tailwind pre-configurado. El sistema de temas permite cambiar entre presets sin modificar el código de los componentes.

## Instalación

```sh
solidiom create my-app --template api-management
```

Pasa `--yes` para saltar los prompts y `--styling` para seleccionar un perfil de estilo.

## Despliegue

Despliega la salida estática a cualquier CDN o plataforma de alojamiento estático. Vercel, Netlify y Cloudflare Pages son destinos soportados.
