import { useEffect, useState } from 'react'
import { AuthContext } from './authContext.js'
import * as api from './api.js'

// On first load, asks the server "who am I?" using the login cookie.
// The cookie itself is invisible to JavaScript (httpOnly), so this call
// is the only way the app learns whether someone is logged in.
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    api
      .getMe()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null)) // 401 = not logged in, which is fine
      .finally(() => setStatus('ready'))
  }, [])

  async function logOut() {
    await api.logOut().catch(() => {}) // even if it fails, forget the user here
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, status, setUser, logOut }}>{children}</AuthContext.Provider>
}
