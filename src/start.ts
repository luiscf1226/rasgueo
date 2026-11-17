import { clerkMiddleware } from '@clerk/tanstack-react-start/server'
import { createCsrfMiddleware, createStart } from '@tanstack/react-start'
import { parseAuthorizedParties } from '~/lib/accountLink'
import { CLERK_ENABLED } from '~/lib/env'

// Con este archivo TanStack Start no añade su middleware CSRF por defecto, así que se añade aquí.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
})

// Con CLERK_AUTHORIZED_PARTIES (orígenes separados por coma) Clerk solo acepta sesiones creadas desde esos orígenes.
// Se lee por request, en el servidor. Sin la variable no restringe (desarrollo y previews).
const clerk = clerkMiddleware(() => ({ authorizedParties: parseAuthorizedParties(process.env.CLERK_AUTHORIZED_PARTIES) }))

export const startInstance = createStart(() => ({
  requestMiddleware: CLERK_ENABLED ? [csrfMiddleware, clerk] : [csrfMiddleware],
}))
