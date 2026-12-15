import { Navigate, Route, Routes } from 'react-router'
import AuthProvider from './features/auth/AuthProvider.jsx'
import { useAuth } from './features/auth/authContext.js'
import RequireAuth from './features/auth/RequireAuth.jsx'
import GuestOnly from './features/auth/GuestOnly.jsx'
import SignUpPage from './features/auth/SignUpPage.jsx'
import LogInPage from './features/auth/LogInPage.jsx'
import CheckInboxPage from './features/auth/CheckInboxPage.jsx'
import VerifyEmailPage from './features/auth/VerifyEmailPage.jsx'
import ProfilePage from './features/profiles/ProfilePage.jsx'
import EditProfilePage from './features/profiles/EditProfilePage.jsx'
import LoadingScreen from './shared/components/LoadingScreen.jsx'
import NotFoundPage from './shared/components/NotFoundPage.jsx'

// Every page of the app, by address.
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<GuestOnly><SignUpPage /></GuestOnly>} />
        <Route path="/login" element={<GuestOnly><LogInPage /></GuestOnly>} />
        <Route path="/check-inbox" element={<CheckInboxPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/u/:username" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/settings/profile" element={<RequireAuth><EditProfilePage /></RequireAuth>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  )
}

// Until the feed exists, home is your profile (or the login page).
function Home() {
  const { user, status } = useAuth()
  if (status === 'loading') return <LoadingScreen />
  return <Navigate to={user ? `/u/${user.username}` : '/login'} replace />
}
