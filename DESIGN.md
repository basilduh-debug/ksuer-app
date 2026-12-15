# KSUer Design

The look, feel and UI rules for KSUer. Follow this file when building any screen. Decisions are dated so changes can be tracked. Open questions are listed at the end.

## Look and feel (Basil, 2026-12-11)

- **Calm, not screaming.** Quiet colors, plenty of space, nothing flashing for attention.
- **Alive, but not distracting.** Every interaction (follow, like, repost, submitting a post) gets a short, smooth response so the app feels alive when you tap something. The motion should be noticed once and then fade into the background, never get in the way.
- **Blue and white** are the main theme.
- **Abstract flowing river lines** decorate the negative (empty) spaces, such as empty states, page backgrounds and headers. They stay subtle and behind content, never behind text where they would hurt readability.
- **Layout reference: X (Twitter) feed.** A single-column feed of posts.
- **Composer behavior:** at the top of the feed, a "What's on your mind?" text bar is shown. When the user scrolls down, it shrinks into a floating compose button in the bottom corner. Scrolling back to the top turns it back into the text bar.

## Motion

- Library: **GSAP** (Basil's suggestion), used through the official `@gsap/react` package (`useGSAP` hook), which cleans up animations automatically in React.
- Motion is short (about 150 to 300 ms) with soft easing. No bouncing or long sequences.
- Respect the system "reduce motion" setting: when it is on, skip or shorten animations.

## Layout rules

- Phone first, single column. Wider screens center the feed column.
- Feed tabs **College / Campus** sit at the top of the feed, like X's "For you / Following" (decided 2026-12-11).
- Phones get a **bottom tab bar**: Home, News, Notifications, Profile (decided 2026-12-11).
- Arabic RTL mirrors the layout. The floating compose button sits in the bottom right in English and the bottom left in Arabic.

## Profile screen (approved 2026-12-14)

- The top of the profile is empty page space with the river lines, used like a cover. Only the back and theme buttons sit there, on ivory circles.
- An ivory profile card holds: large avatar overlapping the card's top edge, name, @username, college and major as small tags, bio, and Posts / Followers / Following counts.
- Someone else's profile: Follow button (pop animation like likes), a "more" menu for report and block, and a "Followed by ... and N others you know" line to help students connect.
- Your own profile: an "Edit profile" button instead, and no mutual-followers line.
- Posts / Reposts tabs below the card, styled like the College / Campus tabs. Reposts show the original author.

## Design system (to fill in)

- Themes: **light and dark mode** (decided 2026-12-11). Follow the system setting by default, with a toggle in settings.
- Two layers (decided 2026-12-11):
  - **Page background** (the negative space): the main blue, with white river lines flowing across it.
  - **Surfaces**: post cards and buttons, in a warm off-white that sits on top of the blue.
- Light mode: page background **#52b2bf** (soft teal blue), surfaces **#FFFFE3** (ivory).
- Dark mode: page background **#151e3d** (deep navy), surfaces **#E5E1D5** (warm off-white).
- River lines are **white in both modes**: organic, swirling lanes like a liquid marble pattern, with the blue taking most of the space and the white lanes in varied widths (decided 2026-12-11). They are the same width in both modes, and each lane has a soft darker shade offset below it: #2f8794 (darker teal) in light mode, #0b1129 (darker navy) in dark mode. Lines never run behind text that sits directly on the page: the top area (logo and College/Campus tabs) stays clear, and the lines fade in below it.
- Text on the surfaces is dark (navy #151e3d) in both modes, which is easy to read on ivory and off-white.
- Accessibility note: white text on #52b2bf has a contrast of about 2.5:1, below the 4.5:1 needed for readable text. Text placed directly on the teal page (like tab labels) should be navy, not white.
- Active states on cards (decided 2026-12-11): a liked heart is **red** (calm red, about #D64550, to be tuned). Other active states, like a "Following" button or a done repost, use **navy #151e3d** so they stand out on ivory without adding more colors.
- Typography: proposed **IBM Plex Sans Arabic** (one font that covers Arabic and English), used in the prototype. Not final yet.
- Spacing, corner radius, shadows: to be chosen.
- Components: Button, PostCard, NewsCard, RepostCard, FeedTabs (College/Campus), Composer bar + floating compose button.

## Prototype

- Feed prototype, approved as the look for now (2026-12-11): https://claude.ai/artifact/N8ZfbyeLxAot4UqQebdGFt
- Source copies: `design/prototype/feed-prototype.dc.html`, `design/prototype/profile-prototype.dc.html`
- River lines reference picture (Basil's, to be inverted): `design/references/river-lines-reference.png`

## Open questions

None right now.
