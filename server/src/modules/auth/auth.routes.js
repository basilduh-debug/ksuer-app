// HTTP layer for auth: read the request, check its shape, call the service,
// send the response. Mounted at /api/auth in src/index.js.
import { Router } from 'express'
import { config } from '../../shared/config.js'
import { HttpError } from '../../shared/errors.js'
import * as auth from './auth.service.js'
import { requireAuth } from './auth.middleware.js'

const router = Router()

// POST /api/auth/signup
// Body: { name, username, email, password }
router.post('/signup', async (req, res) => {
  const input = readSignUpBody(req.body)
  const user = await auth.signUp(input)
  res.status(201).json({ user })
})

// POST /api/auth/login
// Body: { email, password }. On success, sets the login cookie.
router.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!email || !password) {
    throw new HttpError(400, 'Enter your email and password')
  }

  const { token, expiresAt, user } = await auth.logIn({ email, password, ip: req.ip })

  res.cookie(config.sessionCookie, token, {
    httpOnly: true, // page JavaScript can't read it, so an XSS bug can't steal it
    sameSite: 'lax', // other websites can't send it along with their POST requests
    secure: config.isProduction, // HTTPS only in production
    expires: expiresAt,
    path: '/',
  })
  res.json({ user })
})

// POST /api/auth/verify-email
// Body: { token } from the emailed link. The React page at /verify-email
// reads the token from the link and sends it here.
router.post('/verify-email', async (req, res) => {
  const token = typeof req.body?.token === 'string' ? req.body.token : ''
  const user = await auth.verifyEmail(token)
  res.json({ user })
})

// POST /api/auth/resend-verification
// Body: { email }. Same answer whether or not the account exists.
router.post('/resend-verification', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (email) await auth.resendVerification(email)
  res.json({ message: 'If that account needs verifying, a new link is on its way.' })
})

// POST /api/auth/logout
// Deletes the session in the database and clears the cookie.
router.post('/logout', async (req, res) => {
  await auth.logOut(req.cookies?.[config.sessionCookie])
  res.clearCookie(config.sessionCookie, { path: '/' })
  res.status(204).end()
})

// GET /api/auth/me
// Who am I? The client calls this on page load to know if you're logged in.
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

// Picks ONLY the fields sign up needs, cleans them, and checks their shape.
// Anything else in the body (like "role": "admin") is never read, so it
// can't end up in the database. This prevents "mass assignment".
function readSignUpBody(body) {
  const errors = {}
  const text = (value) => (typeof value === 'string' ? value.trim() : '')

  const name = text(body?.name)
  const username = text(body?.username).toLowerCase()
  const email = text(body?.email).toLowerCase()
  // Passwords are not trimmed: a space at the end is part of the password.
  const password = typeof body?.password === 'string' ? body.password : ''

  if (name.length < 1 || name.length > 50) {
    errors.name = 'Name must be 1 to 50 characters'
  }
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    errors.username = 'Username must be 3 to 20 characters: letters, numbers or _'
  }
  const domain = config.allowedEmailDomain
  if (!email.endsWith(`@${domain}`) || !/^[^\s@]+@[^\s@]+$/.test(email)) {
    errors.email = `Use your KSU student email (@${domain})`
  }
  if (!password) {
    errors.password = 'Password is required'
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, Object.values(errors)[0], errors)
  }
  return { name, username, email, password }
}

export default router
