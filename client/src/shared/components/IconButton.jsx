import './IconButton.css'

// A round ivory button for an icon alone, like Back or the theme switch.
// `label` is required: it's what screen readers say, since there's no text.
export default function IconButton({ label, children, ...props }) {
  return (
    <button type="button" className="icon-button" aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}
