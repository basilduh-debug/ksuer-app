// Shared helpers for tests that need the running API and the test database.
import { app } from '../src/app.js'
import { pool } from '../src/shared/db.js'
import { runMigrations } from '../src/shared/migrations.js'
import { setEmailTransport } from '../src/shared/mailer.js'

// Emails the app "sends" during tests land here instead of the terminal.
export const sentEmails = []

// Starts the app on a free port (port 0 = "any free port") and makes sure
// the test database has the latest tables.
export async function startTestServer() {
  setEmailTransport((message) => {
    sentEmails.push(message)
  })

  try {
    await runMigrations({ log: () => {} })
  } catch (err) {
    if (err.code === '3D000') {
      throw new Error(
        'The test database does not exist yet. Create it once with:\n' +
        '  psql -U postgres -c "CREATE DATABASE ksuer_test OWNER ksuer_app;"',
      )
    }
    throw err
  }
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s))
  })
  const baseUrl = `http://localhost:${server.address().port}`
  return { server, baseUrl }
}

export async function stopTestServer(server) {
  if (server) await new Promise((resolve) => server.close(resolve))
  await pool.end()
}

// Empties the tables so every test starts from a clean database.
// CASCADE also empties tables that point at users (like sessions).
export async function resetDatabase() {
  await pool.query('TRUNCATE users RESTART IDENTITY CASCADE')
  sentEmails.length = 0
}

export { pool }
