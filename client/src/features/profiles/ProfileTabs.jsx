import { useState } from 'react'
import './ProfileTabs.css'

const TABS = [
  { id: 'posts', label: 'Posts' },
  { id: 'reposts', label: 'Reposts' },
]

// Posts / Reposts under the profile card. Posts arrive with the feed step,
// so for now each tab shows a friendly empty state.
export default function ProfileTabs({ profile }) {
  const [active, setActive] = useState('posts')
  const firstName = profile.name.split(' ')[0]

  const empty = {
    posts: profile.is_me ? "You haven't posted yet." : `${firstName} hasn't posted yet.`,
    reposts: profile.is_me ? "Posts you repost will show up here." : `${firstName} hasn't reposted anything yet.`,
  }

  return (
    <section className="profile-tabs">
      <div className="profile-tabs__list" role="tablist" aria-label="Profile sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            className="profile-tabs__tab"
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="profile-tabs__panel enter" role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} key={active}>
        <p>{empty[active]}</p>
      </div>
    </section>
  )
}
