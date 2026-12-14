// Business rules for signing up and logging in.
import bcrypt from 'bcrypt'
import { config } from '../../shared/config.js'
import { HttpError } from '../../shared/errors.js'
import * as profiles from '../profiles/profiles.service.js'
import { checkPassword, normalizePassword } from './password-policy.js'

export async function signUp({ name, username, email, password }) {
  password = normalizePassword(password)

  const problems = checkPassword(password, { email, username })
  if (problems.length > 0) {
    throw new HttpError(400, problems[0], { password: problems })
  }

  // bcrypt adds a random "salt" and hashes slowly on purpose, so two
  // students with the same password get different hashes, and guessing
  // millions of passwords against a stolen hash takes far too long.
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds)

  // The account starts unverified (email_verified_at is empty) and as a
  // student. Email verification comes in a later step.
  return profiles.createAccount({ email, passwordHash, name, username })
}
