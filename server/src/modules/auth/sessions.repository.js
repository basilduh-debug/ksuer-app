// The only file that runs SQL on the `sessions` table (owned by the auth module).
import { query } from '../../shared/db.js'

export async function insertSession({ id, userId, expiresAt }) {
  await query(
    'INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
    [id, userId, expiresAt],
  )
}

// Returns the user id for a session that exists and hasn't expired.
export async function findActiveSessionUserId(id) {
  const { rows } = await query(
    'SELECT user_id FROM sessions WHERE id = $1 AND expires_at > now()',
    [id],
  )
  return rows[0]?.user_id ?? null
}

export async function deleteSession(id) {
  await query('DELETE FROM sessions WHERE id = $1', [id])
}

// Housekeeping: old sessions are useless, so remove them.
export async function deleteExpiredSessions(userId) {
  await query('DELETE FROM sessions WHERE user_id = $1 AND expires_at <= now()', [userId])
}
