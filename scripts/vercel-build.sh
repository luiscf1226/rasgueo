#!/usr/bin/env bash
# Build de Vercel.
#
# - Producción: despliega las funciones a Convex prod y compila el frontend con
#   su URL (`npx convex deploy` la inyecta en VITE_CONVEX_URL).
# - Preview con una Preview Deploy Key de Convex (empieza con "preview:"): cada
#   rama tiene su propio backend de Convex.
# - Preview sin esa clave: compila solo el frontend contra el deployment de
#   desarrollo. Las funciones de Convex de la rama NO se despliegan, así que la
#   preview sirve para revisar la interfaz, no cambios de backend.
set -euo pipefail

DEV_CONVEX_URL="https://modest-dog-345.convex.cloud"
key="${CONVEX_DEPLOY_KEY:-}"

if [ "${VERCEL_ENV:-}" = "production" ] || [[ "$key" == preview:* ]]; then
  exec npx convex deploy --cmd 'pnpm build' --cmd-url-env-var-name VITE_CONVEX_URL
fi

export VITE_CONVEX_URL="${VITE_CONVEX_URL:-$DEV_CONVEX_URL}"
echo "Preview sin Preview Deploy Key de Convex: compilo el frontend contra $VITE_CONVEX_URL (no despliego funciones)."
pnpm build
