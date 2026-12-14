// KSUer password policy (see CLAUDE.md, based on NIST SP 800-63B-4).
// Returns a list of problems; an empty list means the password is fine.

const MIN_LENGTH = 12
const MAX_BYTES = 72 // bcrypt ignores everything after 72 bytes

// Passwords that people pick so often that attackers try them first.
// Only ones of 12+ characters matter, since shorter ones fail anyway.
// TODO: replace with a larger leaked-password list.
const COMMON_PASSWORDS = new Set([
  '123456789012', '1234567890123', '12345678901234', '123456123456',
  'qwertyuiopas', 'qwertyuiop123', 'qwerty123456', '1qaz2wsx3edc',
  'password1234', 'password12345', 'password123!', 'passwordpassword',
  'iloveyou1234', 'abcdefghijkl', 'abc123abc123', 'aaaaaaaaaaaa',
  'administrator', 'letmein12345', 'welcome12345', 'football1234',
  'princess1234', 'monkey123456', 'sunshine1234', 'superman1234',
  'kingsaud1234', 'ksustudent123', 'ksupassword123', 'student12345',
])

// Turns different ways of typing the same characters into one form, so a
// password typed on a phone and on a laptop hash the same. Use this before
// checking and before hashing, at sign up and at login.
export function normalizePassword(password) {
  return password.normalize('NFKC')
}

export function checkPassword(password, { email, username }) {
  const problems = []
  const length = [...password].length // counts Arabic and emoji letters correctly
  const lower = password.toLowerCase()

  if (length < MIN_LENGTH) {
    problems.push(`Password must be at least ${MIN_LENGTH} characters`)
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_BYTES) {
    problems.push('Password is too long (about 72 English or 36 Arabic letters at most)')
  }
  if (COMMON_PASSWORDS.has(lower) || /^(.)\1+$/.test(password)) {
    problems.push('This password is too common. Try a short phrase only you would think of')
  }

  // Very short names (like "ali") would block too many normal passwords,
  // so only names of 4+ characters are checked.
  const personal = [email?.split('@')[0], username].filter((s) => s && s.length >= 4)
  if (personal.some((s) => lower.includes(s))) {
    problems.push('Password must not contain your email or username')
  }

  return problems
}
