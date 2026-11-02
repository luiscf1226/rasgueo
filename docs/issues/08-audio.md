# Motor de audio de guitarra (Karplus-Strong)

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Contexto
La maqueta ya sintetiza cuerdas con Web Audio. Hay que pasarlo a un módulo TypeScript probado y sin dependencias de React.

## Tareas
- [ ] `src/audio/engine.ts`: `AudioContext` único creado tras la primera interacción (desbloqueo en iOS)
- [ ] Cadena de salida: ganancia → filtro de cuerpo (peaking ~220 Hz) → pasa-bajos → compresor
- [ ] `ksBuffer(freq)` con caché por frecuencia; periodo `round(sr/freq - 0.5)`
- [ ] `pluck(cuerda, traste, when?, vel?)` con robo de voz por cuerda (una cuerda nueva apaga la anterior)
- [ ] `strum(acorde, "D" | "U", when?)`, `arpeggio(acorde)`
- [ ] Afinación estándar como dato (`OPEN_MIDI = [40,45,50,55,59,64]`) para soportar capo después
- [ ] Tests: frecuencia generada dentro de ±10 cents para cada cuerda al aire (con `OfflineAudioContext` o cálculo del periodo)

## Criterios de aceptación
- Primera nota suena en menos de 50 ms tras el toque en un Android de gama media
- No hay clics audibles al rasguear rápido

## Depende de
- Crear proyecto con TanStack Start, React y TypeScript

---
Propuesta: `docs/propuesta.html`
