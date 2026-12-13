import express from 'express'
import { query } from './shared/db.js'

const app = express()
const PORT = process.env.PORT || 3000

// Parse JSON request bodies into req.body
app.use(express.json())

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

app.listen(PORT, () => {
  console.log(`KSUer API listening on http://localhost:${PORT}`)
})
