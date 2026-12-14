// App settings in one place. Values come from server/.env when set,
// otherwise these defaults are used.
export const config = {
  // Only emails at this domain can sign up (FR-1).
  allowedEmailDomain: process.env.ALLOWED_EMAIL_DOMAIN || 'student.ksu.edu.sa',

  // bcrypt work factor: each +1 doubles the time to hash (and to guess).
  // 12 takes roughly a quarter of a second, slow for attackers, fine for users.
  bcryptRounds: 12,
}
