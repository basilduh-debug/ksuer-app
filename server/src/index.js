import express from 'express'

const app = express()
const PORT = process.env.PORT || 3000

// Parse JSON request bodies into req.body
app.use(express.json())

// Health check: confirms the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`KSUer API listening on http://localhost:${PORT}`)
})
