import { useState } from 'react'
import { useNavigate } from 'react-router'
import RiverLines from '../../shared/components/RiverLines.jsx'
import IconButton from '../../shared/components/IconButton.jsx'
import ThemeToggle from '../../shared/components/ThemeToggle.jsx'
import Button from '../../shared/components/Button.jsx'
import TextField from '../../shared/components/TextField.jsx'
import { useAuth } from '../auth/authContext.js'
import useColleges from './useColleges.js'
import { updateMyProfile } from './api.js'
import './EditProfilePage.css'

const BIO_MAX = 160

export default function EditProfilePage() {
  const navigate = useNavigate()
  const { user, setUser, logOut } = useAuth()
  const { colleges, error: collegesError } = useColleges()

  // Start from the saved profile; null becomes '' so inputs stay controlled
  const [form, setForm] = useState({
    name: user.name,
    username: user.username,
    college: user.college ?? '',
    major: user.major ?? '',
    bio: user.bio ?? '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const majors = colleges?.find((c) => c.id === form.college)?.majors ?? []
  const bioLength = [...form.bio].length

  function update(field, value) {
    const next = { ...form, [field]: value }
    // A new college has different majors, so the old pick no longer fits
    if (field === 'college') next.major = ''
    setForm(next)
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const { user: saved } = await updateMyProfile(form)
      setUser(saved)
      navigate(`/u/${saved.username}`)
    } catch (err) {
      if (err.status === 409) setErrors({ username: err.message })
      else if (Object.keys(err.details).length > 0) setErrors(err.details)
      else setFormError(err.message)
      setSaving(false)
    }
  }

  async function handleLogOut() {
    await logOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="edit-profile">
      <RiverLines />
      <header className="edit-profile__top">
        <IconButton label="Back to your profile" onClick={() => navigate(`/u/${user.username}`)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" className="flip-rtl" />
          </svg>
        </IconButton>
        <ThemeToggle />
      </header>

      <main className="edit-profile__card enter">
        <h1>Edit profile</h1>

        <form className="edit-profile__form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="notice notice--error" role="alert">
              {formError}
            </div>
          )}

          <TextField label="Name" maxLength={50} value={form.name} onChange={(e) => update('name', e.target.value)} error={errors.name} />
          <TextField
            label="Username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            value={form.username}
            onChange={(e) => update('username', e.target.value.toLowerCase())}
            hint="3 to 20 letters, numbers or _"
            error={errors.username}
          />

          <TextField
            as="select"
            label="College"
            value={form.college}
            onChange={(e) => update('college', e.target.value)}
            error={errors.college ?? (collegesError && "Couldn't load the college list. Refresh to try again.")}
            disabled={!colleges}
            selectOptions={[
              { value: '', label: colleges ? 'Choose your college' : 'Loading…' },
              ...(colleges ?? []).map((c) => ({ value: c.id, label: c.en })),
            ]}
          />
          <TextField
            as="select"
            label="Major"
            value={form.major}
            onChange={(e) => update('major', e.target.value)}
            error={errors.major}
            disabled={!form.college}
            hint={form.college ? undefined : 'Pick your college first'}
            selectOptions={[
              { value: '', label: 'Choose your major' },
              ...majors.map((m) => ({ value: m.id, label: m.en })),
            ]}
          />

          <TextField
            label="Bio"
            multiline
            dir="auto"
            rows={4}
            value={form.bio}
            onChange={(e) => update('bio', e.target.value)}
            hint={`${bioLength} / ${BIO_MAX}`}
            error={errors.bio ?? (bioLength > BIO_MAX ? `Keep it to ${BIO_MAX} characters` : undefined)}
            placeholder="What are you into? Clubs, hobbies, what you're studying…"
          />

          <Button type="submit" loading={saving} disabled={bioLength > BIO_MAX}>
            {saving ? 'Saving' : 'Save'}
          </Button>
        </form>
      </main>

      <div className="edit-profile__logout">
        <Button variant="quiet" onClick={handleLogOut}>
          Log out
        </Button>
      </div>
    </div>
  )
}
