import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultNotFoundComponent: () => (
      <main className="wrap py-16">
        <h1 className="font-display text-3xl font-extrabold">Página no encontrada</h1>
        <p className="mt-2 text-muted">Revisa el enlace o vuelve a la ruta.</p>
      </main>
    ),
  })
}
