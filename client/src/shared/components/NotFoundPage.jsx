import { Link } from 'react-router'
import RiverLines from './RiverLines.jsx'
import './NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <main className="not-found">
      <RiverLines />
      <section className="not-found__card enter">
        <h1>This page drifted away</h1>
        <p>The address may be mistyped, or the page doesn't exist yet.</p>
        <Link className="button button--primary" to="/">
          Go home
        </Link>
      </section>
    </main>
  )
}
