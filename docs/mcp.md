# Agregar canciones desde Claude (MCP)

Rasgueo expone un servidor MCP en Convex para que Claude agregue canciones al catálogo. Las canciones viven en la tabla `songs` y aparecen en `/canciones` al instante, con diagramas y practicador.

- **URL:** `https://<deployment>.convex.site/mcp` (producción: `https://colorless-snail-579.convex.site/mcp`)
- **Transporte:** Streamable HTTP, sin estado, solo `POST`
- **Auth:** la variable `MCP_TOKEN` del deployment, como `Authorization: Bearer <token>` o `?token=<token>`. Sin esa variable el servidor responde 401 a todo.

| Herramienta | Qué hace |
|---|---|
| `list_chords` | Acordes que Rasgueo sabe dibujar y tocar |
| `list_songs` | Catálogo y canciones agregadas desde Claude |
| `add_song` | Agrega o reemplaza (mismo título) una canción: título, artista, capo, nivel, secciones con acordes, notas |
| `remove_song` | Borra una canción agregada desde Claude |

Solo acordes y estructura, nunca letras (issue #21). Si la canción usa acordes que no existen en Rasgueo, `add_song` falla y pide transportarla con capo.

## Conectarlo

```bash
# Una vez por deployment
npx convex env set --prod MCP_TOKEN "$(openssl rand -hex 24)"

# Claude Code
claude mcp add --transport http --scope user rasgueo https://colorless-snail-579.convex.site/mcp \
  --header "Authorization: Bearer $(npx convex env get --prod MCP_TOKEN)"
```

En claude.ai (Settings → Connectors → Add custom connector) usa la URL con `?token=<token>`.

Luego: *"Agrega Stand by Me a Rasgueo"*.
