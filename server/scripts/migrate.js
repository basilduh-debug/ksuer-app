// Applies the SQL files in db/migrations, in filename order, once each.
// Run with: npm run migrate
//
// Applied files are recorded in the schema_migrations table, so running
// this again only applies new files. Never edit a migration that has
// already been applied: add a new numbered file instead.

import { readdir, readFile } from 'node:fs/promises'
import { pool } from '../src/shared/db.js'

const MIGRATIONS_DIR = new URL('../db/migrations/', import.meta.url)

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename   TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `)

  const { rows } = await pool.query('SELECT filename FROM schema_migrations')
  const applied = new Set(rows.map((row) => row.filename))

  const files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith('.sql')).sort()
  const pending = files.filter((f) => !applied.has(f))

  if (pending.length === 0) {
    console.log('Database is up to date.')
    return
  }

  for (const file of pending) {
    const sql = await readFile(new URL(file, MIGRATIONS_DIR), 'utf8')
    const client = await pool.connect()
    try {
      // A transaction makes each file all-or-nothing: if any statement
      // fails, none of the file's changes are kept.
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file])
      await client.query('COMMIT')
      console.log(`Applied ${file}`)
    } catch (err) {
      await client.query('ROLLBACK')
      throw new Error(`Migration ${file} failed: ${err.message}`)
    } finally {
      client.release()
    }
  }
}

try {
  await migrate()
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
