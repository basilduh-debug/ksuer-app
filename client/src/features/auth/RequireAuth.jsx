import { Navigate, useLocation } from 'react-router'
import { useAuth } from './authContext.js'
import LoadingScreen from '../../shared/components/LoadingScreen.jsx'

// Wraps pages that need a login. Visitors go to the login page, which
// sends them back here afterwards. (The server checks too: this only
// decides what to show, it isn't the security.)
export default function RequireAuth({ children }) {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
