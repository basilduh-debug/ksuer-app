// Integration tests for viewing and editing profiles.
import { describe, it, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { startTestServer, stopTestServer, resetDatabase, pool } from './helpers.js'
import { resetLoginLimiter } from '../src/modules/auth/login-limiter.js'

let server
let baseUrl
let saraCookie // logged in as Sara before each test

before(async () => {
  ;({ server, baseUrl } = await startTestServer())
})

after(async () => {
  await stopTestServer(server)
})

beforeEach(async () => {
  await resetDatabase()
  resetLoginLimiter()
  saraCookie = await createVerifiedUserAndLogIn(sara)
  await createVerifiedUserAndLogIn(omar)
})

const sara = {
  name: 'Sara Ahmed',
  username: 'sara_a',
  email: 'sara.ahmed@student.ksu.edu.sa',
  password: 'coffee before 8am lecture',
}
const omar = {
  name: 'Omar Khalid',
  username: 'omar_k',
  email: 'omar.k@student.ksu.edu.sa',
  password: 'late night library sessions',
}

function request(method, path, { body, cookie } = {}) {
  return fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(cookie && { Cookie: cookie }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function createVerifiedUserAndLogIn(account) {
  await request('POST', '/api/auth/signup', { body: account })
  await pool.query('UPDATE users SET email_verified_at = now() WHERE username = $1', [account.username])
  const res = await request('POST', '/api/auth/login', { body: account })
  return res.headers.getSetCookie().find((c) => c.startsWith('ksuer_session=')).split(';')[0]
}

function editMe(body) {
  return request('PATCH', '/api/profiles/me', { body, cookie: saraCookie })
}

describe('GET /api/profiles/:username', () => {
  it("shows another student's public profile, without their email", async () => {
    const res = await request('GET', '/api/profiles/omar_k', { cookie: saraCookie })
    assert.equal(res.status, 200)

    const { profile } = await res.json()
    assert.equal(profile.name, 'Omar Khalid')
    assert.equal(profile.is_me, false)
    assert.equal(profile.email, undefined)
    assert.equal(profile.password_hash, undefined)
  })

  it('marks your own profile with is_me', async () => {
    const res = await request('GET', '/api/profiles/SARA_A', { cookie: saraCookie })
    assert.equal((await res.json()).profile.is_me, true)
  })

  it('returns 404 for an unknown username', async () => {
    const res = await request('GET', '/api/profiles/nobody_here', { cookie: saraCookie })
    assert.equal(res.status, 404)
  })

  it('requires a login', async () => {
    const res = await request('GET', '/api/profiles/omar_k')
    assert.equal(res.status, 401)
  })
})

describe('GET /api/profiles/colleges', () => {
  it('lists colleges with English and Arabic names', async () => {
    const res = await request('GET', '/api/profiles/colleges', { cookie: saraCookie })
    const { colleges } = await res.json()
    assert.ok(colleges.length > 0)
    assert.ok(colleges.every((c) => c.id && c.en && c.ar))
  })
})

describe('PATCH /api/profiles/me', () => {
  it('updates the fields that were sent and keeps the rest', async () => {
    const res = await editMe({ bio: 'First year, looking for study buddies', college: 'ccis', major: 'software-engineering' })
    assert.equal(res.status, 200)

    const { user } = await res.json()
    assert.equal(user.bio, 'First year, looking for study buddies')
    assert.equal(user.college, 'ccis')
    assert.equal(user.major, 'software-engineering')
    assert.equal(user.name, 'Sara Ahmed') // not sent, unchanged
  })

  it('ignores role, email and email_verified_at', async () => {
    const res = await editMe({
      role: 'admin',
      email: 'hacker@student.ksu.edu.sa',
      email_verified_at: null,
      bio: 'just a bio',
    })
    assert.equal(res.status, 200)

    const { rows } = await pool.query("SELECT role, email, email_verified_at FROM users WHERE username = 'sara_a'")
    assert.equal(rows[0].role, 'student')
    assert.equal(rows[0].email, sara.email)
    assert.ok(rows[0].email_verified_at)
  })

  it('clears an optional field when sent an empty string', async () => {
    await editMe({ bio: 'something' })
    const { user } = await (await editMe({ bio: '' })).json()
    assert.equal(user.bio, null)
  })

  it('changes the username, in lowercase', async () => {
    const { user } = await (await editMe({ username: 'Sara_New' })).json()
    assert.equal(user.username, 'sara_new')
  })

  it("refuses another student's username", async () => {
    const res = await editMe({ username: 'omar_k' })
    assert.equal(res.status, 409)
  })

  it('rejects a college that is not on the list', async () => {
    const res = await editMe({ college: 'hogwarts' })
    assert.equal(res.status, 400)
    assert.ok((await res.json()).details.college)
  })

  it("rejects a major that isn't in the chosen college", async () => {
    const res = await editMe({ college: 'medicine', major: 'software-engineering' })
    assert.equal(res.status, 400)
    assert.ok((await res.json()).details.major)
  })

  it("checks a new major against the student's saved college", async () => {
    await editMe({ college: 'ccis' })
    assert.equal((await editMe({ major: 'computer-science' })).status, 200)
    assert.equal((await editMe({ major: 'civil-engineering' })).status, 400)
  })

  it('rejects a major before a college is picked', async () => {
    const res = await editMe({ major: 'computer-science' })
    assert.equal(res.status, 400)
  })

  it("clears the old major when the college changes and it doesn't fit", async () => {
    await editMe({ college: 'ccis', major: 'software-engineering' })
    const { user } = await (await editMe({ college: 'engineering' })).json()
    assert.equal(user.college, 'engineering')
    assert.equal(user.major, null)
  })

  it('rejects a bio over 160 characters, counting Arabic letters as one each', async () => {
    assert.equal((await editMe({ bio: 'ب'.repeat(160) })).status, 200)
    assert.equal((await editMe({ bio: 'ب'.repeat(161) })).status, 400)
  })

  it('rejects an empty name and a non-text value', async () => {
    assert.equal((await editMe({ name: '   ' })).status, 400)
    assert.equal((await editMe({ major: 42 })).status, 400)
  })

  it('stores text exactly as data, so SQL in a bio does nothing', async () => {
    const sneaky = "'); DROP TABLE users; --"
    const { user } = await (await editMe({ bio: sneaky })).json()
    assert.equal(user.bio, sneaky)

    const { rows } = await pool.query('SELECT count(*)::int AS n FROM users')
    assert.equal(rows[0].n, 2) // the table is still there, with both students
  })

  it('requires a login', async () => {
    const res = await request('PATCH', '/api/profiles/me', { body: { bio: 'x' } })
    assert.equal(res.status, 401)
  })
})
