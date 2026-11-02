# Analítica de las métricas del MVP

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Métricas de la propuesta
| Métrica | Meta beta |
|---|---|
| Alumnos que terminan el nivel 1 | ≥ 60% |
| Días de práctica por semana | ≥ 4 |
| Semanas hasta la primera canción | ≤ 12 |
| Alumnos virtuales que pasan a física | ≥ 35% |

## Tareas
- [ ] Eventos: `lesson_completed`, `level_completed`, `practice_logged`, `mode_changed`, `song_completed`
- [ ] Herramienta (PostHog u otra) o queries internas de Convex para un tablero simple
- [ ] Consentimiento de cookies si aplica

## Criterios de aceptación
- Las 4 métricas se pueden calcular para la cohorte de la beta

## Depende de
- Guardar el progreso de lecciones en Convex
- Sesiones de práctica y racha diaria

---
Propuesta: `docs/propuesta.html`
