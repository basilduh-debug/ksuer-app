// HTTP layer for profiles. Mounted at /api/profiles in src/app.js.
// Every route needs a login: KSUer is only for KSU students.
import { Router } from 'express'
import { HttpError } from '../../shared/errors.js'
import { requireAuth } from '../auth/auth.middleware.js'
import { COLLEGES } from './colleges.js'
import * as profiles from './profiles.service.js'
import * as rules from './profiles.validation.js'

const router = Router()
router.use(requireAuth)

// GET /api/profiles/colleges
// The lists for the college and major pickers (ids, English and Arabic names).
router.get('/colleges', (req, res) => {
  res.json({ colleges: COLLEGES })
})

// PATCH /api/profiles/me
// Body: any of { name, username, bio, college, major }. Only fields sent change.
router.patch('/me', async (req, res) => {
  const changes = readProfileChanges(req.body)
  const user = await profiles.updateMyProfile(req.user, changes)
  res.json({ user })
})

// GET /api/profiles/:username
router.get('/:username', async (req, res) => {
  const profile = await profiles.getProfile(req.params.username.toLowerCase(), req.user)
  res.json({ profile })
})

// Reads ONLY the editable fields. role, email, email_verified_at and
// anything else in the body are never read, so they can't be changed here.
// For optional fields, an empty string means "clear it" (saved as NULL).
function readProfileChanges(body) {
  const changes = {}
  const errors = {}

  const check = (field, clean, ruleFor, optional) => {
    if (body?.[field] === undefined) return // not sent: leave unchanged
    if (body[field] !== null && typeof body[field] !== 'string') {
      errors[field] = `${field} must be text`
      return
    }
    const value = clean(body[field] ?? '')
    if (optional && value === '') {
      changes[field] = null
      return
    }
    const problem = ruleFor(value)
    if (problem) errors[field] = problem
    else changes[field] = value
  }

  check('name', (v) => v.trim(), rules.nameError, false)
  check('username', (v) => v.trim().toLowerCase(), rules.usernameError, false)
  check('bio', (v) => v.trim(), rules.bioError, true)
  check('major', (v) => v.trim(), rules.majorError, true)
  check('college', (v) => v.trim(), rules.collegeError, true)

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, Object.values(errors)[0], errors)
  }
  return changes
}

export default router
