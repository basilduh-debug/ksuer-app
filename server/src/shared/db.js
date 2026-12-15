import pg from 'pg'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in.')
}

// A pool keeps a few database connections open and reuses them,
// instead of opening a new connection for every request.
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
})

// Run one SQL statement. Always pass user input through `params`
// ($1, $2, ...), never by building the SQL string yourself: pg sends the
// values separately from the SQL, which is what prevents SQL injection.
export function query(text, params) {
  return pool.query(text, params)
}
