import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import AuthLayout from './AuthLayout.jsx'
import * as api from './api.js'

// The page the emailed link opens: /verify-email?token=...
export default function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [status, setStatus] = useState(token ? 'checking' : 'error') // checking | done | error
  const [message, setMessage] = useState(token ? '' : 'This link is missing its code. Open the link from the email again.')
  const sent = useRef(false)

  useEffect(() => {
    // A link works only once. In development React runs effects twice to
    // catch bugs, so remember that we already sent it.
    if (!token || sent.current) return
    sent.current = true
    api
      .verifyEmail(token)
      .then(() => setStatus('done'))
      .catch((err) => {
        setMessage(err.message)
        setStatus('error')
      })
  }, [token])

  if (status === 'checking') {
    return (
      <AuthLayout title="Verifying your email">
        <p role="status">One moment…</p>
      </AuthLayout>
    )
  }

  if (status === 'done') {
    return (
      <AuthLayout title="You're verified!" subtitle="Your KSU email is confirmed. Welcome to KSUer.">
        <Link className="button button--primary" to="/login">
          Log in
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="That link didn't work">
      <div className="notice notice--error" role="alert">
        {message}
      </div>
      <Link className="button button--outline" to="/check-inbox">
        Send a new link
      </Link>
    </AuthLayout>
  )
}
