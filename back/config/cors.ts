import { defineConfig } from '@adonisjs/cors'

/**
 * Configuration options to tweak the CORS policy. The following
 * options are documented on the official documentation website.
 *
 * https://docs.adonisjs.com/guides/security/cors
 */
const lanHost = process.env.LAN_HOST || 'localhost'
const allowedOrigins = new Set
([
  `http://${lanHost}:5173`,
  `https://${lanHost}:8443`,
  'https://localhost:8443',
])

const corsConfig = defineConfig
({
  enabled: true,
  origin: (requestOrigin) => allowedOrigins.has(requestOrigin),
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE'],
  headers: true,
  exposeHeaders: [],
  credentials: true,
  maxAge: 90,
})

export default corsConfig
