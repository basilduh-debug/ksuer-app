// Integration tests for login, logout and "who am I".
import { describe, it, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { startTestServer, stopTestServer, resetDatabase, pool } from './helpers.js'
import { resetLoginLimiter } from '../src/modules/auth/login-limiter.js'

let server
let baseUrl

before(async () => {
  ;({ server, baseUrl } = await startTestServer())
})

after(async () => {
  await stopTestServer(server)
})

beforeEach(async () => {
  await resetDatabase()
  resetLoginLimiter()
  // Every test starts with one existing, verified account
  await post('/api/auth/signup', account)
  await pool.query('UPDATE users SET email_verified_at = now()')
})

const account = {
  name: 'Sara Ahmed',
  username: 'sara_a',
  email: 'sara.ahmed@student.ksu.edu.sa',
  password: 'coffee before 8am lecture',
}

function post(path, body, cookie) {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: JSON.stringify(body ?? {}),
  })
}

function getMe(cookie) {
  return fetch(`${baseUrl}/api/auth/me`, { headers: cookie ? { Cookie: cookie } : {} })
}

function logIn(email = account.email, password = account.password) {
  return post('/api/auth/login', { email, password })
}

// Turns "ksuer_session=abc; Path=/; HttpOnly; ..." into "ksuer_session=abc",
// which is what a browser would send back.
function sessionCookieFrom(res) {
  const header = res.headers.getSetCookie().find((c) => c.startsWith('ksuer_session='))
  return header?.split(';')[0]
}

describe('POST /api/auth/login', () => {
  it('logs in with the right password and sets a safe cookie', async () => {
    const res = await logIn()
    assert.equal(res.status, 200)
    assert.equal((await res.json()).user.username, 'sara_a')

    const header = res.headers.getSetCookie().find((c) => c.startsWith('ksuer_session='))
    assert.ok(header, 'expected a ksuer_session cookie')
    assert.match(header, /HttpOnly/i)
    assert.match(header, /SameSite=Lax/i)
  })

  it('accepts the email in any capitals', async () => {
    const res = await logIn('SARA.Ahmed@student.ksu.edu.sa')
    assert.equal(res.status, 200)
  })

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrongPassword = await logIn(account.email, 'not my password at all')
    const unknownEmail = await logIn('nobody@student.ksu.edu.sa', account.password)

    assert.equal(wrongPassword.status, 401)
    assert.equal(unknownEmail.status, 401)
    assert.deepEqual(await wrongPassword.json(), await unknownEmail.json())
  })

  it('stores only a hash of the session token', async () => {
    const cookie = sessionCookieFrom(await logIn())
    const token = cookie.split('=')[1]

    const { rows } = await pool.query('SELECT id FROM sessions')
    assert.equal(rows.length, 1)
    assert.notEqual(rows[0].id, token)
    assert.equal(rows[0].id, createHash('sha256').update(token).digest('hex'))
  })

  it('blocks further attempts after 5 failures', async () => {
    for (let i = 0; i < 5; i++) {
      assert.equal((await logIn(account.email, 'wrong guess number ' + i)).status, 401)
    }
    // Even the right password is refused while blocked
    const res = await logIn()
    assert.equal(res.status, 429)
    assert.match((await res.json()).error, /Too many failed attempts/)
  })

  it('refuses an unverified account, but only after the password is right', async () => {
    await pool.query('UPDATE users SET email_verified_at = NULL')

    const right = await logIn()
    assert.equal(right.status, 403)
    assert.equal((await right.json()).details.code, 'EMAIL_NOT_VERIFIED')
    assert.equal(sessionCookieFrom(right), undefined)

    // A wrong password still gets the normal 401, revealing nothing
    assert.equal((await logIn(account.email, 'not my password at all')).status, 401)
  })

  it('rejects a missing email or password', async () => {
    const res = await post('/api/auth/login', { email: account.email })
    assert.equal(res.status, 400)
  })
})

describe('GET /api/auth/me', () => {
  it('returns the logged-in user, without the password hash', async () => {
    const cookie = sessionCookieFrom(await logIn())
    const res = await getMe(cookie)
    assert.equal(res.status, 200)

    const { user } = await res.json()
    assert.equal(user.username, 'sara_a')
    assert.equal(user.password_hash, undefined)
  })

  it('returns 401 without a cookie', async () => {
    assert.equal((await getMe()).status, 401)
  })

  it('returns 401 for a made-up token', async () => {
    assert.equal((await getMe('ksuer_session=madeuptoken')).status, 401)
  })

  it('returns 401 when the session has expired', async () => {
    const cookie = sessionCookieFrom(await logIn())
    await pool.query("UPDATE sessions SET expires_at = now() - interval '1 minute'")
    assert.equal((await getMe(cookie)).status, 401)
  })
})

describe('POST /api/auth/logout', () => {
  it('ends the session, so the old cookie stops working', async () => {
    const cookie = sessionCookieFrom(await logIn())

    const res = await post('/api/auth/logout', {}, cookie)
    assert.equal(res.status, 204)

    const { rows } = await pool.query('SELECT count(*)::int AS n FROM sessions')
    assert.equal(rows[0].n, 0)
    assert.equal((await getMe(cookie)).status, 401)
  })

  it('works even when not logged in', async () => {
    assert.equal((await post('/api/auth/logout')).status, 204)
  })
})
