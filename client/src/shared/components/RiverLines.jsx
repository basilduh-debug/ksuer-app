import { RIVER_LANES } from './riverLanes.js'
import './RiverLines.css'

// The white river lines that decorate the page background. Purely
// decorative: hidden from screen readers and never catches clicks.
// `clearTop` keeps the top of the page plain, where text sits on it.
export default function RiverLines({ clearTop = false }) {
  return (
    <svg
      className={`river-lines${clearTop ? ' river-lines--clear-top' : ''}`}
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <g id="river-lanes" fill="none" strokeLinecap="round">
          {RIVER_LANES.map((group) => (
            <g key={group.width} strokeWidth={group.width}>
              {group.paths.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          ))}
        </g>
      </defs>
      {/* A darker copy, nudged down, gives each lane a soft shadow */}
      <use href="#river-lanes" className="river-lines__shade" transform="translate(3 5)" />
      <use href="#river-lanes" className="river-lines__lane" />
    </svg>
  )
}
