// App settings in one place. Values come from server/.env when set,
// otherwise these defaults are used.
export const config = {
  // Only emails at this domain can sign up (FR-1).
  allowedEmailDomain: process.env.ALLOWED_EMAIL_DOMAIN || 'student.ksu.edu.sa',

  // bcrypt work factor: each +1 doubles the time to hash (and to guess).
  // 12 takes roughly a quarter of a second, slow for attackers, fine for users.
  bcryptRounds: 12,

  // How long a login lasts before the student has to log in again.
  sessionDays: 30,

  // How long an email verification link works.
  verificationHours: 24,

  // Address of the React app, used to build links in emails.
  appUrl: process.env.APP_URL || 'http://localhost:5173',

  // Name of the login cookie.
  sessionCookie: 'ksuer_session',

  // In production the site runs on HTTPS, and cookies must only travel over it.
  isProduction: process.env.NODE_ENV === 'production',
}
