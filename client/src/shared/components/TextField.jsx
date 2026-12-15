import { useId } from 'react'
import './TextField.css'

// A labelled form control with an optional hint and error. The hint and
// error are linked to the control so screen readers announce them.
//   as="input" (default) | "select" (pass selectOptions) | multiline for a textarea
export default function TextField({
  label,
  hint,
  error,
  as = 'input',
  multiline = false,
  selectOptions = [],
  children,
  ...controlProps
}) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
  const Control = multiline ? 'textarea' : as

  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">
        <Control
          id={id}
          className="field__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...controlProps}
        >
          {Control === 'select'
            ? selectOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))
            : undefined}
        </Control>
        {children}
      </div>
      {hint && (
        <div id={hintId} className="field__hint">
          {hint}
        </div>
      )}
      {error && (
        <div id={errorId} className="field__error" role="alert">
          {error}
        </div>
      )}
    </div>
  )
}
