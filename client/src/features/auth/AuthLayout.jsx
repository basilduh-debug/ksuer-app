import RiverLines from '../../shared/components/RiverLines.jsx'
import ThemeToggle from '../../shared/components/ThemeToggle.jsx'
import './AuthLayout.css'

// The frame shared by sign up, login and the email screens: logo on the
// plain top of the page, river lines below, one ivory card in the middle.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <RiverLines clearTop />
      <header className="auth__top">
        <span className="auth__logo">KSUer</span>
        <ThemeToggle />
      </header>

      <main className="auth__card enter">
        <h1 className="auth__title">{title}</h1>
        {subtitle && <p className="auth__subtitle">{subtitle}</p>}
        {children}
      </main>

      {footer && <p className="auth__footer">{footer}</p>}
      <p className="auth__disclaimer">Unofficial student project. Not affiliated with King Saud University.</p>
    </div>
  )
}
