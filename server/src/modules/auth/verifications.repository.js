// The only file that runs SQL on the `email_verifications` table.
import { query } from '../../shared/db.js'

// Replaces any older link for this user, so only the newest one works.
export async function replaceVerification({ tokenHash, userId, expiresAt }) {
  await query('DELETE FROM email_verifications WHERE user_id = $1', [userId])
  await query(
    'INSERT INTO email_verifications (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
    [tokenHash, userId, expiresAt],
  )
}

// Deletes the link and returns its user id, but only if it hasn't expired.
// Deleting and reading in one statement means a link can never be used twice.
export async function consumeVerification(tokenHash) {
  const { rows } = await query(
    `DELETE FROM email_verifications
     WHERE token_hash = $1
     RETURNING user_id, expires_at > now() AS still_valid`,
    [tokenHash],
  )
  const row = rows[0]
  return row?.still_valid ? row.user_id : null
}

// When the user's newest link was made (to stop "resend" spam).
export async function lastSentAt(userId) {
  const { rows } = await query(
    'SELECT max(created_at) AS at FROM email_verifications WHERE user_id = $1',
    [userId],
  )
  return rows[0]?.at ?? null
}
