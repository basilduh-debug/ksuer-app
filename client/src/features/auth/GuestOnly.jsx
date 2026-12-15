import { Navigate } from 'react-router'
import { useAuth } from './authContext.js'
import LoadingScreen from '../../shared/components/LoadingScreen.jsx'

// For sign up and login: someone already logged in goes to their profile.
export default function GuestOnly({ children }) {
  const { user, status } = useAuth()
  if (status === 'loading') return <LoadingScreen />
  if (user) return <Navigate to={`/u/${user.username}`} replace />
  return children
}
