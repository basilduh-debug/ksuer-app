// The only file that runs SQL on the `users` table.
// Every value goes in as a $1, $2 parameter, never pasted into the SQL text.
import { query } from '../../shared/db.js'

// Columns that are safe to send back to the account owner.
// password_hash is deliberately not in this list.
const OWNER_COLUMNS = `
  id, email, role, name, username, college, major, bio, avatar_url,
  email_verified_at, created_at
`

// Columns anyone logged in may see on someone's profile. No email: students'
// emails contain their student number, so they stay private.
const PUBLIC_COLUMNS = `
  id, role, name, username, college, major, bio, avatar_url, created_at
`

// The only columns updateProfile may touch. Column names can't be sent as
// $1 parameters, so they must come from this fixed list, never from the request.
const EDITABLE_COLUMNS = ['name', 'username', 'college', 'major', 'bio']

export async function findPublicByUsername(username) {
  const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE username = $1`, [username])
  return rows[0] ?? null
}

// changes: an object like { bio: 'Hi', college: 'ccis' }
export async function updateProfile(id, changes) {
  const columns = Object.keys(changes).filter((c) => EDITABLE_COLUMNS.includes(c))
  if (columns.length === 0) return findById(id)

  // Builds "name = $2, bio = $3": names from our list, values as parameters.
  const setClause = columns.map((column, i) => `${column} = $${i + 2}`).join(', ')
  const { rows } = await query(
    `UPDATE users SET ${setClause}, updated_at = now()
     WHERE id = $1
     RETURNING ${OWNER_COLUMNS}`,
    [id, ...columns.map((c) => changes[c])],
  )
  return rows[0] ?? null
}

export async function insertUser({ email, passwordHash, name, username }) {
  // `role` is not inserted here, so the database default ('student') always applies.
  const { rows } = await query(
    `INSERT INTO users (email, password_hash, name, username)
     VALUES ($1, $2, $3, $4)
     RETURNING ${OWNER_COLUMNS}`,
    [email, passwordHash, name, username],
  )
  return rows[0]
}

export async function findById(id) {
  const { rows } = await query(`SELECT ${OWNER_COLUMNS} FROM users WHERE id = $1`, [id])
  return rows[0] ?? null
}

// Only used by login: the one place that needs the password hash.
export async function findCredentialsByEmail(email) {
  const { rows } = await query(
    'SELECT id, password_hash, email_verified_at FROM users WHERE email = $1',
    [email],
  )
  return rows[0] ?? null
}

export async function findVerificationStatusByEmail(email) {
  const { rows } = await query(
    'SELECT id, email, email_verified_at FROM users WHERE email = $1',
    [email],
  )
  return rows[0] ?? null
}

// Sets the verified time once; verifying again keeps the first time.
export async function markEmailVerified(id) {
  const { rows } = await query(
    `UPDATE users
     SET email_verified_at = COALESCE(email_verified_at, now()), updated_at = now()
     WHERE id = $1
     RETURNING ${OWNER_COLUMNS}`,
    [id],
  )
  return rows[0] ?? null
}

export async function findIdByEmail(email) {
  const { rows } = await query('SELECT id FROM users WHERE email = $1', [email])
  return rows[0] ?? null
}

export async function findIdByUsername(username) {
  const { rows } = await query('SELECT id FROM users WHERE username = $1', [username])
  return rows[0] ?? null
}
