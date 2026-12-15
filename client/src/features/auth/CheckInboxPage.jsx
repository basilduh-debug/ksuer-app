import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import Button from '../../shared/components/Button.jsx'
import TextField from '../../shared/components/TextField.jsx'
import AuthLayout from './AuthLayout.jsx'
import * as api from './api.js'

const RESEND_WAIT_SECONDS = 60 // matches the server's one-email-a-minute limit

// Shown after sign up (and from login when the email isn't verified yet).
export default function CheckInboxPage() {
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [message, setMessage] = useState('')
  const [wait, setWait] = useState(0)

  // Counts the resend wait down by one every second
  useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function resend(event) {
    event.preventDefault()
    if (!email.trim()) return
    setStatus('sending')
    try {
      const { message } = await api.resendVerification(email)
      setMessage(message)
      setStatus('sent')
      setWait(RESEND_WAIT_SECONDS)
    } catch (err) {
      setMessage(err.message)
      setStatus('error')
    }
  }

  return (
    <AuthLayout
      title="Check your inbox"
      subtitle={
        location.state?.email
          ? `We sent a link to ${location.state.email}. Open it to activate your account.`
          : 'Open the link we emailed you to activate your account.'
      }
      footer={
        <>
          Verified already? <Link to="/login">Log in</Link>
        </>
      }
    >
      {import.meta.env.DEV && (
        <p className="notice">
          Development mode: no real email is sent. The link is printed in the terminal where the server runs.
        </p>
      )}

      <form className="auth__form" onSubmit={resend} noValidate>
        <p>No email after a few minutes? Check your junk folder, or send a new link.</p>
        {!location.state?.email && (
          <TextField
            label="KSU student email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}
        {status === 'sent' && (
          <div className="notice notice--success" role="status">
            {message}
          </div>
        )}
        {status === 'error' && (
          <div className="notice notice--error" role="alert">
            {message}
          </div>
        )}
        <Button type="submit" variant="outline" loading={status === 'sending'} disabled={wait > 0}>
          {wait > 0 ? `Send again in ${wait}s` : 'Send a new link'}
        </Button>
      </form>
    </AuthLayout>
  )
}
