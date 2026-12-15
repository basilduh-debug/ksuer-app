// Calls to the server's /api/profiles endpoints.
import { apiFetch } from '../../shared/api.js'

export const getProfile = (username) => apiFetch(`/profiles/${encodeURIComponent(username)}`)
export const updateMyProfile = (changes) => apiFetch('/profiles/me', { method: 'PATCH', body: changes })
export const getColleges = () => apiFetch('/profiles/colleges')
