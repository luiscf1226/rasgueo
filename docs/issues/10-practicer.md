# Practicador de progresiones con metrónomo

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Contexto
Toca la progresión de una canción con el patrón balada (↓ · ↓ ↑ · ↑ ↓ ↑ en corcheas), un compás por acorde.

## Tareas
- [ ] Scheduler con lookahead (intervalo 25 ms, ventana 120 ms) usando el reloj de `AudioContext`
- [ ] BPM de 50 a 120, cambiable mientras suena
- [ ] Metrónomo con acento en el tiempo 1, activable
- [ ] Resaltar el golpe y el acorde actuales sincronizados con el audio, no con `setInterval`
- [ ] Progresiones desde el contenido (canciones y ejercicios)
- [ ] Parámetros en la URL (`/guitarra?prog=mi-ultimo-dia&bpm=72`) con `validateSearch` de TanStack Router
- [ ] Detener audio al salir de la ruta

## Criterios de aceptación
- Sin deriva audible tras 5 minutos a 72 bpm
- El resaltado coincide con el sonido a simple vista

## Depende de
- Motor de audio de guitarra (Karplus-Strong)
- Componente de mástil y selector de acordes

---
Propuesta: `docs/propuesta.html`
