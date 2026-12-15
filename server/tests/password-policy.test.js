// Unit tests: they call checkPassword() directly, no server or database.
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { checkPassword, normalizePassword } from '../src/modules/auth/password-policy.js'

const account = { email: 'sara.ahmed@student.ksu.edu.sa', username: 'sara_a' }

describe('checkPassword', () => {
  it('accepts a 12+ character passphrase', () => {
    assert.deepEqual(checkPassword('coffee before 8am lecture', account), [])
  })

  it('rejects 11 characters and accepts exactly 12', () => {
    assert.match(checkPassword('abcdefghijk', account)[0], /at least 12/)
    assert.deepEqual(checkPassword('abcdefghijkm', account), [])
  })

  it('counts Arabic letters as one character each, not by bytes', () => {
    // 12 Arabic letters are 24 bytes, but still exactly 12 characters
    assert.deepEqual(checkPassword('قهوةالصباحين', account), [])
    assert.match(checkPassword('قهوةالصباح', account)[0], /at least 12/)
  })

  it('accepts exactly 72 bytes and rejects 73', () => {
    assert.deepEqual(checkPassword('ab'.repeat(36), account), [])
    assert.match(checkPassword('ab'.repeat(36) + 'c', account)[0], /too long/)
  })

  it('rejects long Arabic passwords over 72 bytes', () => {
    const password = 'محاضرة'.repeat(7) // 42 letters = 84 bytes
    assert.ok(checkPassword(password, account).some((p) => /too long/.test(p)))
  })

  it('rejects common passwords, ignoring capital letters', () => {
    assert.match(checkPassword('PASSWORD1234', account)[0], /too common/)
    assert.match(checkPassword('qwerty123456', account)[0], /too common/)
  })

  it('rejects one character repeated', () => {
    assert.match(checkPassword('zzzzzzzzzzzzzz', account)[0], /too common/)
  })

  it('rejects a password containing the username or the email name', () => {
    assert.match(checkPassword('hello Sara_A my friend', account)[0], /email or username/)
    assert.match(checkPassword('i am sara.ahmed here', account)[0], /email or username/)
  })

  it('does not block passwords over very short usernames', () => {
    // "ali" is too short to check, or it would block "reality check now"
    assert.deepEqual(checkPassword('reality check now', { email: 'x@student.ksu.edu.sa', username: 'ali' }), [])
  })

  it('needs no symbols, digits or capitals', () => {
    assert.deepEqual(checkPassword('quiet library mornings', account), [])
  })
})

describe('normalizePassword', () => {
  it('turns look-alike characters into one form', () => {
    // Full-width letters (from some phone keyboards) become normal ones
    assert.equal(normalizePassword('ｐａｓｓ'), 'pass')
  })
})
