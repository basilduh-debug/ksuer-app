// Calls to the server's /api/auth endpoints.
import { apiFetch } from '../../shared/api.js'

export const signUp = (account) => apiFetch('/auth/signup', { method: 'POST', body: account })
export const logIn = (email, password) => apiFetch('/auth/login', { method: 'POST', body: { email, password } })
export const logOut = () => apiFetch('/auth/logout', { method: 'POST' })
export const getMe = () => apiFetch('/auth/me')
export const verifyEmail = (token) => apiFetch('/auth/verify-email', { method: 'POST', body: { token } })
export const resendVerification = (email) =>
  apiFetch('/auth/resend-verification', { method: 'POST', body: { email } })
