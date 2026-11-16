import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

/** Rutas que necesitan sesión. Sin sesión (o sin Clerk) redirige a /entrar. */
export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context }) => {
    if (!context.userId) throw redirect({ to: '/entrar' })
  },
  component: Outlet,
})
