import './Button.css'

// variant: 'primary' (filled navy) | 'outline' | 'quiet'
// While `loading`, the button is disabled and says so to screen readers.
export default function Button({ variant = 'primary', loading = false, disabled, children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`button button--${variant} ${className}`}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
    >
      {loading && <span className="button__spinner" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  )
}
