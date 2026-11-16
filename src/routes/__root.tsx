/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { ClerkProvider, Show, SignInButton, UserButton, useAuth } from '@clerk/tanstack-react-start'
import { auth } from '@clerk/tanstack-react-start/server'
import { esES } from '@clerk/localizations'
import type { ConvexQueryClient } from '@convex-dev/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { HeadContent, Link, Outlet, Scripts, createRootRouteWithContext, useRouteContext } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { ConvexProviderWithAuth, type ConvexReactClient } from 'convex/react'
import { ConvexProviderWithClerk } from 'convex/react-clerk'
import { CLERK_ENABLED } from '~/lib/env'
import { SessionProvider } from '~/lib/session'
import { ModeToggle, StreakBadge } from '~/components/ui'
import appCss from '~/styles/app.css?url'

/** Sin Clerk nadie inicia sesión, pero `useConvexAuth` sigue necesitando un proveedor de auth. */
const NO_AUTH = { isLoading: false, isAuthenticated: false, fetchAccessToken: async () => null }
const useNoAuth = () => NO_AUTH

const fetchClerkAuth = createServerFn({ method: 'GET' }).handler(async () => {
  const { userId, getToken } = await auth()
  return { userId, token: await getToken() }
})

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
  convexClient: ConvexReactClient
  convexQueryClient: ConvexQueryClient
}>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Rasgueo · Aprende guitarra hasta tocar Tercer Cielo' },
      { name: 'description', content: 'Aprende guitarra en español, con guitarra física o virtual.' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  beforeLoad: async (ctx) => {
    if (!CLERK_ENABLED) return { userId: null }
    const { userId, token } = await fetchClerkAuth()
    // Solo existe durante SSR: autentica las queries que corren en el servidor.
    if (token) ctx.context.convexQueryClient.serverHttpClient?.setAuth(token)
    return { userId }
  },
  shellComponent: RootDocument,
  component: RootLayout,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        {CLERK_ENABLED ? <ClerkProvider localization={esES}>{children}</ClerkProvider> : children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  const { convexClient } = useRouteContext({ from: Route.id })
  const page = (
    <>
      <nav className="border-b border-line">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
          <Link to="/" className="font-display text-xl font-extrabold">Rasgueo</Link>
          <div className="flex flex-wrap gap-4 text-sm font-semibold text-muted">
            <Link to="/plan" activeProps={{ className: 'text-ink' }}>2 semanas</Link>
            <Link to="/plan-experto" activeProps={{ className: 'text-ink' }}>Experto</Link>
            <Link to="/tutoriales" activeProps={{ className: 'text-ink' }}>Tutoriales</Link>
            <Link to="/leer" activeProps={{ className: 'text-ink' }}>Lector</Link>
            <Link to="/ruta" activeProps={{ className: 'text-ink' }}>Ruta</Link>
            <Link to="/canciones" activeProps={{ className: 'text-ink' }}>Canciones</Link>
            <Link to="/acordes" activeProps={{ className: 'text-ink' }}>Acordes</Link>
            <Link to="/herramientas" activeProps={{ className: 'text-ink' }}>Herramientas</Link>
            <Link to="/hoy" activeProps={{ className: 'text-ink' }}>Hoy</Link>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <StreakBadge />
            <ModeToggle />
          </div>
          {CLERK_ENABLED && (
            <div>
              <Show when="signed-in">
                <div className="flex items-center gap-3">
                  <Link to="/perfil" className="text-sm font-semibold text-muted" activeProps={{ className: 'text-ink' }}>Perfil</Link>
                  <UserButton />
                </div>
              </Show>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="rounded-full px-4 py-2 text-sm font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">Iniciar sesión</button>
                </SignInButton>
              </Show>
            </div>
          )}
        </div>
      </nav>
      <Outlet />
      <footer className="wrap border-t border-line py-6 text-sm text-muted">
        Tercer Cielo es un proyecto independiente y no está afiliado a este sitio.
      </footer>
    </>
  )
  if (!CLERK_ENABLED) {
    return (
      <ConvexProviderWithAuth client={convexClient} useAuth={useNoAuth}>
        <SessionProvider>{page}</SessionProvider>
      </ConvexProviderWithAuth>
    )
  }
  return (
    <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
      <SessionProvider>{page}</SessionProvider>
    </ConvexProviderWithClerk>
  )
}
