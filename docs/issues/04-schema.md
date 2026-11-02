# Esquema de datos en Convex

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Contexto
El contenido de las lecciones vive en el repo (TypeScript versionado, ver issue de contenido). Convex solo guarda lo que es del usuario.

## Tablas (`convex/schema.ts`)
| Tabla | Campos | Índices |
|---|---|---|
| `users` | `clerkId`, `name`, `email`, `imageUrl?`, `mode: "fisica" \| "virtual"`, `timezone`, `createdAt` | `by_clerkId` |
| `lessonProgress` | `userId`, `lessonId` (string del contenido), `levelId`, `completedAt` | `by_user`, `by_user_lesson` |
| `practiceSessions` | `userId`, `day` (YYYY-MM-DD en la zona del usuario), `minutes`, `kind: "calentamiento" \| "acordes" \| "ritmo" \| "cancion"`, `createdAt` | `by_user_day` |
| `recordings` | `userId`, `levelId`, `storageId`, `durationSec`, `createdAt` | `by_user_level` |

## Tareas
- [ ] Escribir el esquema con `defineSchema` / `defineTable` y validadores `v`
- [ ] Helper `getCurrentUser(ctx)` que lee la identidad de Clerk y busca por `by_clerkId`; lanza error si no hay sesión
- [ ] Usar `customQuery` / `customMutation` de `convex-helpers` para `authedQuery` y `authedMutation`

## Criterios de aceptación
- `npx convex dev` despliega el esquema sin errores
- Ninguna función pública de usuario se puede llamar sin sesión

## Depende de
- Conectar Convex con TanStack Query

---
Propuesta: `docs/propuesta.html`
