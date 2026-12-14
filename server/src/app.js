// Builds the Express app: middleware, routes and error handling.
// It does NOT start listening; src/index.js does that. Keeping them apart
// lets the tests start their own copy of the app on a free port.
import express from 'express'
import { query } from './shared/db.js'
import { errorHandler } from './shared/errors.js'
import authRoutes from './modules/auth/auth.routes.js'

export const app = express()

// Parse JSON request bodies into req.body (and refuse huge ones)
app.use(express.json({ limit: '100kb' }))

// Health check: confirms the server is running and can reach the database
app.get('/api/health', async (req, res) => {
  try {
    await query('SELECT 1')
    res.json({ status: 'ok', database: 'ok' })
  } catch (err) {
    console.error('Health check: database unreachable:', err.message)
    res.status(503).json({ status: 'error', database: 'unreachable' })
  }
})

// Feature modules
app.use('/api/auth', authRoutes)

// Unknown /api routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Must be last: turns thrown errors into JSON responses
app.use(errorHandler)
