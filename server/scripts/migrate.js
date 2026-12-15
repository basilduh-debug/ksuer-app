// Run with: npm run migrate
// The migration logic lives in src/shared/migrations.js so the tests can reuse it.
import { pool } from '../src/shared/db.js'
import { runMigrations } from '../src/shared/migrations.js'

try {
  await runMigrations()
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
