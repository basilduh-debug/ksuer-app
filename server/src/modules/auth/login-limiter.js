// Slows down password guessing: after too many failed logins for the same
// email from the same address, further attempts are refused for a while.
//
// The counts live in memory, so they reset when the server restarts. That's
// fine for one server; with several servers we'd keep them in the database.

const MAX_FAILURES = 5
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes

const failures = new Map() // key -> { count, firstAt }

function keyFor(ip, email) {
  return `${ip}|${email}`
}

// Returns how many seconds to wait, or 0 if the attempt is allowed.
export function secondsUntilAllowed(ip, email) {
  const entry = failures.get(keyFor(ip, email))
  if (!entry) return 0

  const elapsed = Date.now() - entry.firstAt
  if (elapsed > WINDOW_MS) {
    failures.delete(keyFor(ip, email))
    return 0
  }
  return entry.count >= MAX_FAILURES ? Math.ceil((WINDOW_MS - elapsed) / 1000) : 0
}

export function recordFailure(ip, email) {
  const key = keyFor(ip, email)
  const entry = failures.get(key)
  if (!entry || Date.now() - entry.firstAt > WINDOW_MS) {
    failures.set(key, { count: 1, firstAt: Date.now() })
  } else {
    entry.count += 1
  }
}

export function clearFailures(ip, email) {
  failures.delete(keyFor(ip, email))
}

// For tests only: start every test with a clean slate.
export function resetLoginLimiter() {
  failures.clear()
}
