# Rasgueo

Plataforma web en español para aprender guitarra, física o virtual, hasta tocar canciones de Tercer Cielo completas.

- **Propuesta y maqueta funcional:** [`docs/propuesta.html`](docs/propuesta.html) (ábrela en el navegador)
- **Backlog:** las issues del repo, agrupadas en 4 milestones. Fuente: [`scripts/issues.py`](scripts/issues.py), copia en [`docs/issues/`](docs/issues/)

## Stack

React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Fases

| Milestone | Semanas | Qué sale |
|---|---|---|
| Fase 0 · Fundaciones | 1 | Proyecto, Convex, Clerk, esquema, rutas, diseño, CI |
| Fase 1 · Guitarra virtual + niveles 0–2 | 1–3 | Motor de audio, mástil, practicador, contenido |
| Fase 2 · Cuentas, progreso, afinador | 4–6 | Progreso, racha, práctica de hoy, afinador, grabación |
| Fase 3 · Canciones + beta | 7–8 | Canciones, derechos, deploy, analítica, beta con 20 alumnos |

Tercer Cielo no está afiliado a este proyecto.

## Desarrollo

```bash
pnpm install
npx convex dev  # la primera vez crea tu deployment de desarrollo y escribe .env.local
pnpm dev        # http://localhost:3000
pnpm test
pnpm typecheck
pnpm build && pnpm start   # servidor Node en .output/
```

Si `npx convex dev` avisa que `/tmp` está en otro sistema de archivos, usa `CONVEX_TMPDIR=$PWD/.convex-tmp`.

### Cuentas (Clerk)

Las cuentas usan la app "Rasgueo" de Clerk, que ya tiene activada la integración con Convex. Sin claves de Clerk en `.env.local` la app funciona sin cuentas y el progreso se guarda en el navegador.

1. Pon `VITE_CLERK_PUBLISHABLE_KEY` y `CLERK_SECRET_KEY` en `.env.local` (Clerk → API keys).
2. Cada deployment de Convex necesita `CLERK_JWT_ISSUER_DOMAIN`, o `npx convex dev` falla:
   `npx convex env set CLERK_JWT_ISSUER_DOMAIN https://accurate-grouse-1603.clerk.accounts.dev`

En local y en las previews se usa la instancia de desarrollo de Clerk (`pk_test_…`). Producción (https://rasgueo.lcfapps.com) usa la instancia de producción (`pk_live_…`), que solo funciona en ese dominio. Ver `docs/deploy.md`.

Al iniciar sesión, el progreso del navegador se sube a la cuenta una sola vez.

| Carpeta | Qué hay |
|---|---|
| `src/routes/` | `/`, `/plan` (2 semanas con guitarra), `/ruta`, `/ruta/$nivel`, `/leccion/$id`, `/guitarra`, `/canciones`, `/canciones/$slug`, `/afinador`, `/hoy`, `/entrar`, `/perfil` (con sesión) |
| `src/content/` | Niveles, lecciones, plan de 2 semanas, acordes y canciones (sin letras) |
| `src/audio/` | Motor de guitarra, practicador, afinador y cálculo de notas |
| `src/lib/` | Sesión, progreso, hitos, modo y práctica (Convex con sesión, navegador sin ella) |
| `convex/` | Esquema, usuarios, progreso, práctica, grabaciones, métricas y servidor MCP de canciones (`http.ts`) |

Métricas de la beta: `npx convex run analytics:metrics`.

Deploy a producción: [`docs/deploy.md`](docs/deploy.md). Agregar canciones desde Claude: [`docs/mcp.md`](docs/mcp.md).
