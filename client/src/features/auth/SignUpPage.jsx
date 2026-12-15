import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Button from '../../shared/components/Button.jsx'
import TextField from '../../shared/components/TextField.jsx'
import AuthLayout from './AuthLayout.jsx'
import PasswordField from './PasswordField.jsx'
import * as api from './api.js'

const EMPTY = { name: '', username: '', email: '', password: '' }

export default function SignUpPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Returns an onChange handler for one field. Builds a new object instead
  // of changing the old one (never mutate state).
  const update = (field, clean = (v) => v) => (event) => {
    setForm({ ...form, [field]: clean(event.target.value) })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setFormError('')
    try {
      await api.signUp(form)
      navigate('/check-inbox', { state: { email: form.email.trim().toLowerCase() } })
    } catch (err) {
      setErrors(fieldErrorsFrom(err))
      if (!err.details || Object.keys(err.details).length === 0) {
        // 409s name the field in their message; anything else goes on top
        if (err.status === 409) setErrors({ [/email/i.test(err.message) ? 'email' : 'username']: err.message })
        else setFormError(err.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Join KSUer"
      subtitle="Meet other KSU students. Your KSU student email keeps it students-only."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="notice notice--error" role="alert">
            {formError}
          </div>
        )}

        <TextField
          label="Name"
          autoComplete="name"
          maxLength={50}
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          required
        />
        <TextField
          label="Username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          value={form.username}
          onChange={update('username', (v) => v.toLowerCase())}
          hint="3 to 20 letters, numbers or _. This is your @handle."
          error={errors.username}
          required
        />
        <TextField
          label="KSU student email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@student.ksu.edu.sa"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          required
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          showHints
          required
        />

        <Button type="submit" loading={submitting}>
          {submitting ? 'Creating your account' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}

// The server sends { details: { email: '...', password: ['...'] } }.
// Turn every value into one message per field.
function fieldErrorsFrom(err) {
  const result = {}
  for (const [field, message] of Object.entries(err.details ?? {})) {
    result[field] = Array.isArray(message) ? message[0] : message
  }
  return result
}
