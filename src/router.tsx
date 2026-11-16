import { ConvexQueryClient } from '@convex-dev/react-query'
import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import { CONVEX_URL } from '~/lib/env'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  if (!CONVEX_URL) throw new Error('Falta VITE_CONVEX_URL. Corre `npx convex dev` o copia .env.example a .env.local.')
  const convexClient = new ConvexReactClient(CONVEX_URL, { unsavedChangesWarning: false })
  const convexQueryClient = new ConvexQueryClient(convexClient)
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        queryKeyHashFn: convexQueryClient.hashFn(),
        queryFn: convexQueryClient.queryFn(),
      },
    },
  })
  convexQueryClient.connect(queryClient)

  const router = createRouter({
    routeTree,
    defaultPreload: 'intent',
    scrollRestoration: true,
    context: { queryClient, convexClient, convexQueryClient },
    defaultNotFoundComponent: () => (
      <main className="wrap py-16">
        <h1 className="font-display text-3xl font-extrabold">Página no encontrada</h1>
        <p className="mt-2 text-muted">Revisa el enlace o vuelve a la ruta.</p>
      </main>
    ),
    Wrap: ({ children }) => <ConvexProvider client={convexClient}>{children}</ConvexProvider>,
  })
  setupRouterSsrQueryIntegration({ router, queryClient })
  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
