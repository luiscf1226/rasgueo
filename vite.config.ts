import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // Nitro detecta el proveedor al compilar (Vercel en su build; servidor Node en local).
  plugins: [tailwindcss(), tanstackStart(), nitro(), viteReact()],
})
