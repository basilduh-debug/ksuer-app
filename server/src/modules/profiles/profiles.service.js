// Business rules for accounts and profiles. The profiles module owns the
// `users` table; other modules (like auth) call these functions instead of
// querying `users` themselves.
import * as repo from './profiles.repository.js'
import { HttpError } from '../../shared/errors.js'
import { isMajorOf } from './colleges.js'

// PostgreSQL's error code for "this would break a UNIQUE rule".
const UNIQUE_VIOLATION = '23505'

export function getAccountById(id) {
  return repo.findById(id)
}

export function getCredentialsByEmail(email) {
  return repo.findCredentialsByEmail(email)
}

export function getVerificationStatusByEmail(email) {
  return repo.findVerificationStatusByEmail(email)
}

export function markEmailVerified(id) {
  return repo.markEmailVerified(id)
}

export async function getProfile(username, viewer) {
  const profile = await repo.findPublicByUsername(username)
  if (!profile) throw new HttpError(404, 'No student with that username')
  // Counts (posts, followers, following) arrive with the feed and follows.
  return { ...profile, is_me: viewer?.id === profile.id }
}

// `me` is the logged-in user (req.user), with their current college and major.
export async function updateMyProfile(me, changes) {
  const userId = me.id
  changes = matchMajorToCollege(me, changes)

  if (changes.username) {
    const owner = await repo.findIdByUsername(changes.username)
    if (owner && owner.id !== userId) throw new HttpError(409, 'That username is taken')
  }
  try {
    return await repo.updateProfile(userId, changes)
  } catch (err) {
    if (err.code === UNIQUE_VIOLATION) throw new HttpError(409, 'That username is taken')
    throw err
  }
}

// A major must belong to the student's college: the one being saved now,
// or their current one if the college isn't changing.
function matchMajorToCollege(me, changes) {
  const college = 'college' in changes ? changes.college : me.college
  const result = { ...changes }

  if (result.major) {
    if (!college) {
      throw new HttpError(400, 'Pick your college first', { major: 'Pick your college first' })
    }
    if (!isMajorOf(college, result.major)) {
      throw new HttpError(400, "That major isn't in your college", { major: "That major isn't in your college" })
    }
  } else if ('college' in changes && !('major' in changes) && me.major && !isMajorOf(college, me.major)) {
    // Changing college without picking a new major: the old major no
    // longer fits, so clear it instead of keeping a wrong pair.
    result.major = null
  }
  return result
}

export async function createAccount({ email, passwordHash, name, username }) {
  // Friendly checks first, so the user gets a clear message.
  if (await repo.findIdByEmail(email)) {
    throw new HttpError(409, 'An account with this email already exists')
  }
  if (await repo.findIdByUsername(username)) {
    throw new HttpError(409, 'That username is taken')
  }

  try {
    return await repo.insertUser({ email, passwordHash, name, username })
  } catch (err) {
    // Two sign ups with the same email or username at the same moment can
    // both pass the checks above. The database's UNIQUE rule still stops
    // the second one; turn that into the same friendly message.
    if (err.code === UNIQUE_VIOLATION) {
      const field = err.constraint === 'users_email_key' ? 'email' : 'username'
      throw new HttpError(409, field === 'email'
        ? 'An account with this email already exists'
        : 'That username is taken')
    }
    throw err
  }
}
