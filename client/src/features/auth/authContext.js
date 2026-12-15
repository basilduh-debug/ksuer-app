import { createContext, useContext } from 'react'

// Shares "who is logged in" with every screen, without passing it down
// through props. AuthProvider.jsx fills it in.
export const AuthContext = createContext(null)

// In a component: const { user, status, setUser, logOut } = useAuth()
// status: 'loading' while checking the cookie, then 'ready'.
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}
