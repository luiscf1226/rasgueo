/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import appCss from '~/styles/app.css?url'

export const Route = createRootRoute({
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
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  return (
    <>
      <nav className="border-b border-line">
        <div className="wrap flex items-center gap-6 py-4">
          <Link to="/" className="font-display text-xl font-extrabold">Rasgueo</Link>
          <div className="flex gap-4 text-sm font-semibold text-muted">
            <Link to="/ruta" activeProps={{ className: 'text-ink' }}>Ruta</Link>
            <Link to="/guitarra" activeProps={{ className: 'text-ink' }}>Guitarra virtual</Link>
          </div>
        </div>
      </nav>
      <Outlet />
      <footer className="wrap border-t border-line py-6 text-sm text-muted">
        Tercer Cielo es un proyecto independiente y no está afiliado a este sitio.
      </footer>
    </>
  )
}
