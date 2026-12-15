// Loaded before every test file (see the "test" script in package.json).
// Points the app at the TEST database so tests never touch real data.
//
// Uses TEST_DATABASE_URL from .env if set; otherwise it takes DATABASE_URL
// and swaps the database name for "ksuer_test".

const source = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
if (!source) {
  throw new Error('Set DATABASE_URL (or TEST_DATABASE_URL) in server/.env to run the tests')
}

const url = new URL(source)
if (!process.env.TEST_DATABASE_URL) {
  url.pathname = '/ksuer_test'
}

// Safety net: refuse to run against anything not named *_test, because the
// tests delete every row in the tables they use.
if (!url.pathname.endsWith('_test')) {
  throw new Error(`Refusing to run tests against "${url.pathname.slice(1)}": the database name must end in _test`)
}

process.env.DATABASE_URL = url.toString()
