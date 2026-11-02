# Componente de mástil y selector de acordes

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Tareas
- [ ] `<Fretboard>` en SVG: 6 cuerdas, cejuela, 5 trastes, incrustaciones en 3 y 5, nombres de cuerdas
- [ ] Tocar cualquier traste suena la nota y muestra `Cuerda 3 · traste 2 · La (A3)`
- [ ] Mostrar la digitación del acorde actual: ×, o, puntos con número de dedo
- [ ] `<ChordPicker>` con los 8 acordes de la ruta + E; versión fácil marcada
- [ ] Teclado: 1–9 eligen acorde, J rasga abajo, K rasga arriba (ignorar si el foco está en un input)
- [ ] Botones: Rasgar abajo, Rasgar arriba, Arpegio
- [ ] Táctil: `pointerdown` y `touch-action: manipulation`; scroll horizontal en móvil

## Criterios de aceptación
- Funciona con mouse, toque y teclado
- Lector de pantalla anuncia el acorde seleccionado

## Depende de
- Motor de audio de guitarra (Karplus-Strong)
- Sistema de diseño y layout base
- Modelo de contenido: niveles, lecciones, acordes y canciones

---
Propuesta: `docs/propuesta.html`
