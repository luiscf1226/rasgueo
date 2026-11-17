import { clerkMiddleware } from '@clerk/tanstack-react-start/server'
import { createCsrfMiddleware, createStart } from '@tanstack/react-start'
import { CLERK_ENABLED, clerkAuthorizedParties } from '~/lib/env'

// Con este archivo TanStack Start no añade su middleware CSRF por defecto, así que se añade aquí.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
})

export const startInstance = createStart(() => ({
  requestMiddleware: CLERK_ENABLED
    ? [
        csrfMiddleware,
        clerkMiddleware({ authorizedParties: clerkAuthorizedParties(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) }),
      ]
    : [csrfMiddleware],
}))
