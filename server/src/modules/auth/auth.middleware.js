// Middleware other modules use to protect their routes, for example:
//   router.patch('/me', requireAuth, handler)
// It lives in the auth module (not shared/) because it needs the auth
// module's sessions; other modules import it from here.
import { config } from '../../shared/config.js'
import { HttpError } from '../../shared/errors.js'
import { getUserForToken } from './auth.service.js'

// Looks up the session cookie and puts the logged-in user on req.user
// (or null). Runs on every request; it never blocks one.
export async function loadUser(req, res, next) {
  req.user = await getUserForToken(req.cookies?.[config.sessionCookie])
  next()
}

// Blocks the request with 401 unless someone is logged in.
export function requireAuth(req, res, next) {
  if (!req.user) throw new HttpError(401, 'Please log in first')
  next()
}
