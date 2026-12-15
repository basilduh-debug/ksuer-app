import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Button from '../../shared/components/Button.jsx'
import TextField from '../../shared/components/TextField.jsx'
import AuthLayout from './AuthLayout.jsx'
import PasswordField from './PasswordField.jsx'
import { useAuth } from './authContext.js'
import * as api from './api.js'

export default function LogInPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [needsVerifying, setNeedsVerifying] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setSubmitting(true)
    setError('')
    setNeedsVerifying(false)
    try {
      const { user } = await api.logIn(email, password)
      setUser(user)
      // Back to the page that asked for a login, or to your profile
      navigate(location.state?.from ?? `/u/${user.username}`, { replace: true })
    } catch (err) {
      if (err.details?.code === 'EMAIL_NOT_VERIFIED') setNeedsVerifying(true)
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      footer={
        <>
          New to KSUer? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="notice notice--error" role="alert">
            {error}
            {needsVerifying && (
              <>
                {' '}
                <Link to="/check-inbox" state={{ email: email.trim().toLowerCase() }}>
                  Send a new link
                </Link>
              </>
            )}
          </div>
        )}

        <TextField
          label="KSU student email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@student.ksu.edu.sa"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button type="submit" loading={submitting}>
          {submitting ? 'Logging in' : 'Log in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
