import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'fs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  server: {
    hmr: {
      protocol: 'wss',
      clientPort: 8443,
    },
    https: {
      key: fs.readFileSync(new URL('./cert.key', import.meta.url)),
      cert: fs.readFileSync(new URL('./cert.crt', import.meta.url)),
    },
	port: 5173
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
