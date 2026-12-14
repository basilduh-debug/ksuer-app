// Integration tests for email verification (FR-2).
import { describe, it, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { startTestServer, stopTestServer, resetDatabase, pool, sentEmails } from './helpers.js'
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
})

const account = {
  name: 'Sara Ahmed',
  username: 'sara_a',
  email: 'sara.ahmed@student.ksu.edu.sa',
  password: 'coffee before 8am lecture',
}

function post(path, body) {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

// Pulls the token out of the link in the last email "sent".
function tokenFromLastEmail() {
  const { text } = sentEmails.at(-1)
  return new URL(text.match(/https?:\/\/\S+/)[0]).searchParams.get('token')
}

describe('email verification', () => {
  it('sends a verification link to the new account', async () => {
    await post('/api/auth/signup', account)

    assert.equal(sentEmails.length, 1)
    assert.equal(sentEmails[0].to, account.email)
    assert.match(sentEmails[0].text, /\/verify-email\?token=/)
  })

  it('stores only a hash of the link token', async () => {
    await post('/api/auth/signup', account)
    const { rows } = await pool.query('SELECT token_hash FROM email_verifications')
    assert.equal(rows.length, 1)
    assert.notEqual(rows[0].token_hash, tokenFromLastEmail())
  })

  it('verifies the email, after which login works', async () => {
    await post('/api/auth/signup', account)
    assert.equal((await post('/api/auth/login', account)).status, 403)

    const res = await post('/api/auth/verify-email', { token: tokenFromLastEmail() })
    assert.equal(res.status, 200)
    assert.ok((await res.json()).user.email_verified_at)

    assert.equal((await post('/api/auth/login', account)).status, 200)
  })

  it('works only once', async () => {
    await post('/api/auth/signup', account)
    const token = tokenFromLastEmail()

    assert.equal((await post('/api/auth/verify-email', { token })).status, 200)
    assert.equal((await post('/api/auth/verify-email', { token })).status, 400)
  })

  it('rejects an expired link', async () => {
    await post('/api/auth/signup', account)
    await pool.query("UPDATE email_verifications SET expires_at = now() - interval '1 minute'")

    const res = await post('/api/auth/verify-email', { token: tokenFromLastEmail() })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /invalid or has expired/)
  })

  it('rejects a made-up or missing token', async () => {
    assert.equal((await post('/api/auth/verify-email', { token: 'madeup' })).status, 400)
    assert.equal((await post('/api/auth/verify-email', {})).status, 400)
  })

  it('resend makes a new link and the old one stops working', async () => {
    await post('/api/auth/signup', account)
    const oldToken = tokenFromLastEmail()
    // Pretend the first email was sent 2 minutes ago, past the 1-minute limit
    await pool.query("UPDATE email_verifications SET created_at = now() - interval '2 minutes'")

    await post('/api/auth/resend-verification', { email: account.email })
    assert.equal(sentEmails.length, 2)

    assert.equal((await post('/api/auth/verify-email', { token: oldToken })).status, 400)
    assert.equal((await post('/api/auth/verify-email', { token: tokenFromLastEmail() })).status, 200)
  })

  it('resend sends at most one email a minute', async () => {
    await post('/api/auth/signup', account)
    await post('/api/auth/resend-verification', { email: account.email })
    assert.equal(sentEmails.length, 1)
  })

  it('resend gives the same answer for unknown emails and sends nothing', async () => {
    await post('/api/auth/signup', account)
    await pool.query("UPDATE email_verifications SET created_at = now() - interval '2 minutes'")

    const known = await post('/api/auth/resend-verification', { email: account.email })
    const unknown = await post('/api/auth/resend-verification', { email: 'nobody@student.ksu.edu.sa' })

    assert.equal(known.status, 200)
    assert.equal(unknown.status, 200)
    assert.deepEqual(await known.json(), await unknown.json())
    assert.equal(sentEmails.length, 2) // sign up + the one real resend
  })
})
