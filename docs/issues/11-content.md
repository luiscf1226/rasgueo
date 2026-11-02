# Modelo de contenido: niveles, lecciones, acordes y canciones

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Contexto
El contenido es estático y versionado en el repo para poder revisarlo en PRs.

## Tareas
- [ ] Tipos en `src/content/types.ts`: `Chord`, `Lesson`, `Level`, `Song`, `Progression`
- [ ] `chords.ts`: Em, G, D, A, C, Am, Bm (fácil y con cejilla), F#m (fácil y con cejilla), E — trastes, dedos, nombre en español
- [ ] `levels.ts`: los 6 niveles y 28 lecciones de la propuesta, con hito, consejo físico y consejo virtual
- [ ] `songs.ts`: secciones con progresiones; sin letras
- [ ] Test que valida: ids únicos, cada lección apunta a un nivel, cada acorde usado existe

## Criterios de aceptación
- La tabla de la propuesta y el contenido coinciden
- El test de integridad pasa

## Depende de
- Crear proyecto con TanStack Start, React y TypeScript

---
Propuesta: `docs/propuesta.html`
