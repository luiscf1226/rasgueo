# Afinador por micrófono

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Tareas
- [ ] `getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })`
- [ ] Detección de tono en el dispositivo (autocorrelación o YIN) en un `AudioWorklet`
- [ ] Mostrar cuerda más cercana, nota y desviación en cents (±50) con aguja
- [ ] Modo por cuerda: elegir cuerda y tocar la nota de referencia con el motor de audio
- [ ] Mensajes claros si se niega el permiso o no hay micrófono
- [ ] Ningún audio sale del dispositivo

## Criterios de aceptación
- Detecta las 6 cuerdas al aire con error menor a 5 cents en una guitarra real

## Depende de
- Motor de audio de guitarra (Karplus-Strong)

---
Propuesta: `docs/propuesta.html`
