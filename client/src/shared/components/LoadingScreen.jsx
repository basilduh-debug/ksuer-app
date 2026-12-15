import RiverLines from './RiverLines.jsx'
import './LoadingScreen.css'

export default function LoadingScreen({ label = 'Loading' }) {
  return (
    <div className="loading-screen" role="status">
      <RiverLines />
      <span className="loading-screen__dot" aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  )
}
