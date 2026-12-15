// Integration tests: they send real HTTP requests to the app, which writes
// to the ksuer_test database (see tests/setup.js).
import { describe, it, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcrypt'
import { startTestServer, stopTestServer, resetDatabase, pool } from './helpers.js'

let server
let baseUrl

// Runs once, before all tests in this file
before(async () => {
  ;({ server, baseUrl } = await startTestServer())
})

// Runs once, after all tests in this file
after(async () => {
  await stopTestServer(server)
})

// Runs before EACH test, so tests can't affect each other
beforeEach(async () => {
  await resetDatabase()
})

// A valid sign up body; tests copy it and change one thing.
const valid = {
  name: 'Sara Ahmed',
  username: 'sara_a',
  email: 'sara.ahmed@student.ksu.edu.sa',
  password: 'coffee before 8am lecture',
}

function signUp(body) {
  return fetch(`${baseUrl}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

async function findUser(username) {
  const { rows } = await pool.query('SELECT * FROM users WHERE username = $1', [username])
  return rows[0]
}

describe('POST /api/auth/signup', () => {
  it('creates a student account and returns it without the password hash', async () => {
    const res = await signUp(valid)
    assert.equal(res.status, 201)

    const { user } = await res.json()
    assert.equal(user.username, 'sara_a')
    assert.equal(user.role, 'student')
    assert.equal(user.email_verified_at, null)
    assert.equal(user.password_hash, undefined)
  })

  it('ignores "role": "admin" in the request and saves a student', async () => {
    const res = await signUp({ ...valid, role: 'admin' })
    assert.equal(res.status, 201)
    assert.equal((await findUser('sara_a')).role, 'student')
  })

  it('stores a bcrypt hash, never the plain password', async () => {
    await signUp(valid)
    const { password_hash } = await findUser('sara_a')

    assert.notEqual(password_hash, valid.password)
    assert.match(password_hash, /^\$2b\$12\$/) // bcrypt, cost 12
    assert.ok(await bcrypt.compare(valid.password, password_hash))
  })

  it('saves the email in lowercase', async () => {
    await signUp({ ...valid, email: 'Sara.Ahmed@Student.KSU.edu.sa' })
    assert.equal((await findUser('sara_a')).email, 'sara.ahmed@student.ksu.edu.sa')
  })

  it('rejects a duplicate email', async () => {
    await signUp(valid)
    const res = await signUp({ ...valid, username: 'someone_else' })
    assert.equal(res.status, 409)
    assert.match((await res.json()).error, /email already exists/)
  })

  it('rejects a duplicate username, whatever its capitals', async () => {
    await signUp(valid)
    const res = await signUp({ ...valid, username: 'SARA_A', email: 'other@student.ksu.edu.sa' })
    assert.equal(res.status, 409)
    assert.match((await res.json()).error, /username is taken/)
  })

  for (const email of [
    'sara@gmail.com',
    'sara@ksu.edu.sa',
    'sara@student.ksu.edu.sa.evil.com',
    'sara@fakestudent.ksu.edu.sa',
    '@student.ksu.edu.sa',
  ]) {
    it(`rejects the email ${email}`, async () => {
      const res = await signUp({ ...valid, email })
      assert.equal(res.status, 400)
      assert.ok((await res.json()).details.email)
    })
  }

  it('rejects a password under 12 characters', async () => {
    const res = await signUp({ ...valid, password: 'too short' })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /at least 12/)
  })

  it('rejects a password over 72 bytes', async () => {
    const res = await signUp({ ...valid, password: 'محاضرة'.repeat(7) })
    assert.equal(res.status, 400)
    assert.ok((await res.json()).details.password.some((p) => /too long/.test(p)))
  })

  it('rejects a common password', async () => {
    const res = await signUp({ ...valid, password: 'Password1234' })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /too common/)
  })

  it('rejects a password containing the username', async () => {
    const res = await signUp({ ...valid, password: 'hi i am sara_a here' })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /email or username/)
  })

  it('rejects a password containing the email name', async () => {
    const res = await signUp({ ...valid, password: 'sara.ahmed loves coffee' })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /email or username/)
  })

  it('rejects malformed JSON', async () => {
    const res = await signUp('{"name": "oops"')
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /valid JSON/)
  })

  it('rejects an empty body, listing every missing field', async () => {
    const res = await signUp({})
    assert.equal(res.status, 400)
    const { details } = await res.json()
    assert.deepEqual(Object.keys(details).sort(), ['email', 'name', 'password', 'username'])
  })

  it('accepts an Arabic name and an Arabic password', async () => {
    const res = await signUp({ ...valid, name: 'سارة أحمد', password: 'قهوة قبل محاضرة الثامنة' })
    assert.equal(res.status, 201)

    const saved = await findUser('sara_a')
    assert.equal(saved.name, 'سارة أحمد')
    assert.ok(await bcrypt.compare('قهوة قبل محاضرة الثامنة', saved.password_hash))
  })
})
