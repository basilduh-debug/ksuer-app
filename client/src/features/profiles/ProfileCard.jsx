import { Link } from 'react-router'
import useColleges, { collegeName, majorName } from './useColleges.js'
import './ProfileCard.css'

const joinedFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })

// The ivory card at the top of a profile (DESIGN.md, "Profile screen").
export default function ProfileCard({ profile }) {
  const { colleges } = useColleges()
  const college = collegeName(colleges, profile.college)
  const major = majorName(colleges, profile.college, profile.major)
  const incomplete = profile.is_me && (!profile.college || !profile.bio)

  return (
    <section className="profile-card enter" aria-labelledby="profile-name">
      <div className="profile-card__top">
        <Avatar name={profile.name} />
        <div className="profile-card__actions">
          {profile.is_me && (
            <Link className="button button--outline" to="/settings/profile">
              Edit profile
            </Link>
          )}
          {/* Follow, report and block arrive with the follows and moderation steps */}
        </div>
      </div>

      <div>
        <h1 id="profile-name" className="profile-card__name" dir="auto">
          {profile.name}
        </h1>
        <div className="profile-card__username">@{profile.username}</div>
      </div>

      {(college || major) && (
        <ul className="profile-card__tags" aria-label="College and major">
          {college && <li className="tag tag--college">{college}</li>}
          {major && <li className="tag">{major}</li>}
        </ul>
      )}

      {profile.bio && (
        <p className="profile-card__bio" dir="auto">
          {profile.bio}
        </p>
      )}

      <p className="profile-card__meta">Joined {joinedFormat.format(new Date(profile.created_at))}</p>

      {incomplete && (
        <Link to="/settings/profile" className="profile-card__nudge">
          Add your college and a short bio so classmates can find you →
        </Link>
      )}
    </section>
  )
}

// Until photo uploads exist, the avatar shows the first letter of the name
function Avatar({ name }) {
  const initial = [...name.trim()][0]?.toUpperCase() ?? '?'
  return (
    <div className="profile-card__avatar" aria-hidden="true">
      {initial}
    </div>
  )
}
