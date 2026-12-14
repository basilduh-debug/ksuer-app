// Business rules for signing up, logging in and logging out.
import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import { config } from '../../shared/config.js'
import { HttpError } from '../../shared/errors.js'
import * as profiles from '../profiles/profiles.service.js'
import { sendEmail } from '../../shared/mailer.js'
import * as sessions from './sessions.repository.js'
import * as verifications from './verifications.repository.js'
import * as limiter from './login-limiter.js'
import { checkPassword, normalizePassword } from './password-policy.js'

export async function signUp({ name, username, email, password }) {
  password = normalizePassword(password)

  const problems = checkPassword(password, { email, username })
  if (problems.length > 0) {
    throw new HttpError(400, problems[0], { password: problems })
  }

  // bcrypt adds a random "salt" and hashes slowly on purpose, so two
  // students with the same password get different hashes, and guessing
  // millions of passwords against a stolen hash takes far too long.
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds)

  // The account starts unverified (email_verified_at is empty) and as a
  // student. It can't log in until the emailed link is opened.
  const user = await profiles.createAccount({ email, passwordHash, name, username })
  await sendVerificationEmail(user)
  return user
}

// Opening the emailed link sends its token here.
export async function verifyEmail(token) {
  const userId = token ? await verifications.consumeVerification(hashToken(token)) : null
  if (!userId) {
    throw new HttpError(400, 'This link is invalid or has expired. Request a new one from the login page.')
  }
  return profiles.markEmailVerified(userId)
}

// Always answers the same way, whether or not the email has an account,
// so this can't be used to find out who is registered.
export async function resendVerification(email) {
  const account = await profiles.getVerificationStatusByEmail(email)
  if (!account || account.email_verified_at) return

  // At most one email a minute per account, so nobody can flood an inbox.
  const lastSent = await verifications.lastSentAt(account.id)
  if (lastSent && Date.now() - new Date(lastSent).getTime() < 60 * 1000) return

  await sendVerificationEmail(account)
}

async function sendVerificationEmail(user) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + config.verificationHours * 60 * 60 * 1000)
  await verifications.replaceVerification({ tokenHash: hashToken(token), userId: user.id, expiresAt })

  const link = `${config.appUrl}/verify-email?token=${token}`
  await sendEmail({
    to: user.email,
    subject: 'Verify your KSUer email',
    text: `Welcome to KSUer!\n\nOpen this link to verify your email:\n${link}\n\nIt works for ${config.verificationHours} hours. If you didn't sign up, ignore this email.`,
  })
}

// One message for "no such email" and "wrong password", so the login form
// can't be used to find out which emails have accounts.
const LOGIN_FAILED = 'Email or password is incorrect'

// A real bcrypt hash of a random value. When the email doesn't exist we
// still compare against this, so a wrong email takes as long as a wrong
// password and the response time doesn't give the answer away either.
const DUMMY_HASH = bcrypt.hashSync(randomBytes(16).toString('hex'), config.bcryptRounds)

export async function logIn({ email, password, ip }) {
  const wait = limiter.secondsUntilAllowed(ip, email)
  if (wait > 0) {
    throw new HttpError(429, `Too many failed attempts. Try again in ${Math.ceil(wait / 60)} minutes.`)
  }

  const account = await profiles.getCredentialsByEmail(email)
  const passwordMatches = await bcrypt.compare(
    normalizePassword(password),
    account?.password_hash ?? DUMMY_HASH,
  )

  if (!account || !passwordMatches) {
    limiter.recordFailure(ip, email)
    throw new HttpError(401, LOGIN_FAILED)
  }

  limiter.clearFailures(ip, email)

  // Checked only after the password is right, so it reveals nothing to
  // someone who doesn't know the password (FR-2).
  if (!account.email_verified_at) {
    throw new HttpError(403, 'Please verify your email first. Check your inbox for the link.', {
      code: 'EMAIL_NOT_VERIFIED',
    })
  }

  await sessions.deleteExpiredSessions(account.id)

  const { token, expiresAt } = await createSession(account.id)
  const user = await profiles.getAccountById(account.id)
  return { token, expiresAt, user }
}

export async function logOut(token) {
  if (token) await sessions.deleteSession(hashToken(token))
}

// Returns the logged-in user for a cookie token, or null.
export async function getUserForToken(token) {
  if (!token) return null
  const userId = await sessions.findActiveSessionUserId(hashToken(token))
  return userId ? profiles.getAccountById(userId) : null
}

// The token is 32 random bytes: impossible to guess. The browser gets the
// token itself; the database only gets its SHA-256 hash.
async function createSession(userId) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + config.sessionDays * 24 * 60 * 60 * 1000)
  await sessions.insertSession({ id: hashToken(token), userId, expiresAt })
  return { token, expiresAt }
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}
