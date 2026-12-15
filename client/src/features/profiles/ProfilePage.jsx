import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import RiverLines from '../../shared/components/RiverLines.jsx'
import IconButton from '../../shared/components/IconButton.jsx'
import ThemeToggle from '../../shared/components/ThemeToggle.jsx'
import Button from '../../shared/components/Button.jsx'
import ProfileCard from './ProfileCard.jsx'
import ProfileTabs from './ProfileTabs.jsx'
import { getProfile } from './api.js'
import './ProfilePage.css'

export default function ProfilePage() {
  const { username } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null) // { for, status: ready | missing | error, ... }
  const [attempt, setAttempt] = useState(0) // bumped by "Try again"

  useEffect(() => {
    let stale = false // ignore a late answer if the student already moved on
    getProfile(username)
      .then(({ profile }) => ({ status: 'ready', profile }))
      .catch((err) => ({ status: err.status === 404 ? 'missing' : 'error', message: err.message }))
      .then((outcome) => {
        if (!stale) setResult({ for: `${username}#${attempt}`, ...outcome })
      })
    return () => {
      stale = true
    }
  }, [username, attempt])

  // Until the answer for this username (and attempt) arrives, we're loading
  const state = result?.for === `${username}#${attempt}` ? result : { status: 'loading' }
  const load = () => setAttempt(attempt + 1)

  return (
    <div className="profile-page">
      <RiverLines />
      {/* The empty top of the page works like a cover: only these two buttons sit on it */}
      <header className="profile-page__top">
        <IconButton label="Back" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" className="flip-rtl" />
          </svg>
        </IconButton>
        <ThemeToggle />
      </header>

      <main className="profile-page__body">
        {state.status === 'loading' && <ProfileSkeleton />}

        {state.status === 'missing' && (
          <section className="profile-page__message enter">
            <h1>No student here</h1>
            <p>There's no one with the username @{username}. Check the spelling and try again.</p>
          </section>
        )}

        {state.status === 'error' && (
          <section className="profile-page__message enter" role="alert">
            <h1>Couldn't load this profile</h1>
            <p>{state.message}</p>
            <Button variant="outline" onClick={load}>
              Try again
            </Button>
          </section>
        )}

        {state.status === 'ready' && (
          <>
            <ProfileCard profile={state.profile} />
            <ProfileTabs profile={state.profile} />
          </>
        )}
      </main>
    </div>
  )
}

// A grey outline of the card while it loads, so the page doesn't jump
function ProfileSkeleton() {
  return (
    <section className="profile-skeleton" aria-busy="true" aria-label="Loading profile">
      <div className="profile-skeleton__avatar" />
      <div className="profile-skeleton__line profile-skeleton__line--wide" />
      <div className="profile-skeleton__line" />
      <div className="profile-skeleton__line profile-skeleton__line--wide" />
    </section>
  )
}
