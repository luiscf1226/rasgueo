import { SignIn } from '@clerk/tanstack-react-start'
import { Link, createFileRoute } from '@tanstack/react-router'
import { CLERK_ENABLED } from '~/lib/env'

export const Route = createFileRoute('/entrar')({
  head: () => ({ meta: [{ title: 'Iniciar sesión · Rasgueo' }] }),
  component: Entrar,
})

function Entrar() {
  return (
    <main className="wrap grid justify-items-center gap-4 py-16">
      {CLERK_ENABLED ? (
        <SignIn routing="hash" forceRedirectUrl="/perfil" />
      ) : (
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl font-extrabold">Las cuentas no están activadas</h1>
          <p className="mt-2 text-muted">Puedes usar todo el sitio sin cuenta. Tu progreso se guarda en este navegador.</p>
          <Link to="/ruta" className="mt-4 inline-block font-semibold text-sky hover:underline">Ir a la ruta</Link>
        </div>
      )}
    </main>
  )
}
