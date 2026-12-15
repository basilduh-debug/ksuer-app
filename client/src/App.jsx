import { Route, Routes } from 'react-router'
import RiverLines from './shared/components/RiverLines.jsx'
import ThemeToggle from './shared/components/ThemeToggle.jsx'

// Every page of the app, by address. Screens are added here as they're built.
export default function App() {
  return (
    <Routes>
      <Route
        path="*"
        element={
          <main style={{ padding: 24 }}>
            <RiverLines clearTop />
            <ThemeToggle />
            <h1 style={{ color: 'var(--on-page)' }}>KSUer</h1>
          </main>
        }
      />
    </Routes>
  )
}
