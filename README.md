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
pnpm dev        # http://localhost:3000
pnpm test       # contenido y afinación
pnpm typecheck
pnpm build && pnpm start
```

Copia `.env.example` a `.env.local`. Convex (#2) y Clerk (#3) todavía no están conectados.

| Carpeta | Qué hay |
|---|---|
| `src/routes/` | Rutas de TanStack Router (`/`, `/ruta`) |
| `src/content/` | Niveles, lecciones, acordes y canciones (sin letras) |
| `src/audio/` | Motor de guitarra Karplus-Strong y cálculo de notas |
