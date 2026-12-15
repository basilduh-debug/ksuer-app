// Quick hints while typing. They mirror the server's password policy
// (server/src/modules/auth/password-policy.js), but the server's check is
// the one that counts: it also blocks common passwords.

export const MIN_LENGTH = 12
const MAX_BYTES = 72

export function passwordHints(password) {
  const length = [...password].length
  const bytes = new TextEncoder().encode(password).length
  return {
    longEnough: length >= MIN_LENGTH,
    tooLong: bytes > MAX_BYTES,
    remaining: Math.max(0, MIN_LENGTH - length),
  }
}
