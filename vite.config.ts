import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { productionClientMetadata } from './src/atproto/client-metadata.ts'

/** Emits the OAuth client metadata, which account hosts fetch at sign-in. */
function clientMetadata(): Plugin {
  return {
    name: 'client-metadata.ts',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'client-metadata.json',
        source: JSON.stringify(productionClientMetadata, null, 2),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), clientMetadata()],
  // Our security rules only allow fonts served as files.
  build: { assetsInlineLimit: 0 },
  // atproto OAuth only allows local development on the IP, not on "localhost".
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  test: { include: ['src/**/*.test.ts'] },
})
