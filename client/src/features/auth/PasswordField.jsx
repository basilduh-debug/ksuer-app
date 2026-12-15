import { useState } from 'react'
import TextField from '../../shared/components/TextField.jsx'
import { passwordHints } from './passwordRules.js'
import './PasswordField.css'

// A password input with a Show/Hide button. With `showHints`, it tells the
// student how many characters are left as they type (used at sign up).
export default function PasswordField({ value, showHints = false, error, ...props }) {
  const [visible, setVisible] = useState(false)
  const hints = passwordHints(value)

  let hint
  if (showHints) {
    if (hints.tooLong) hint = 'Too long: keep it under about 72 English or 36 Arabic letters.'
    else if (!value) hint = 'At least 12 characters. A short phrase works well, like "coffee before 8am lecture".'
    else if (!hints.longEnough) hint = `${hints.remaining} more character${hints.remaining === 1 ? '' : 's'} to go.`
    else hint = '✓ Long enough.'
  }

  return (
    <TextField
      type={visible ? 'text' : 'password'}
      value={value}
      hint={hint}
      error={error}
      {...props}
    >
      <button
        type="button"
        className="password-field__toggle"
        onClick={() => setVisible((v) => !v)}
        aria-pressed={visible}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </TextField>
  )
}
