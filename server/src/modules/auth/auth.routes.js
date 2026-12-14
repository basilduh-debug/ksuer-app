// HTTP layer for auth: read the request, check its shape, call the service,
// send the response. Mounted at /api/auth in src/index.js.
import { Router } from 'express'
import { config } from '../../shared/config.js'
import { HttpError } from '../../shared/errors.js'
import * as auth from './auth.service.js'

const router = Router()

// POST /api/auth/signup
// Body: { name, username, email, password }
router.post('/signup', async (req, res) => {
  const input = readSignUpBody(req.body)
  const user = await auth.signUp(input)
  res.status(201).json({ user })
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
