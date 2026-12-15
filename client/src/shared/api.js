// One place for talking to the server. Every feature's api.js uses this.

// An error from the server, with its status (401, 409...) and the per-field
// messages it sent back in `details`, so forms can show them next to fields.
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details ?? {}
  }
}

export async function apiFetch(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      // Sends and receives the login cookie (same address thanks to the Vite proxy)
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, "Can't reach KSUer. Check your connection and try again.")
  }

  if (res.status === 204) return null

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(res.status, data.error ?? 'Something went wrong. Please try again.', data.details)
  }
  return data
}
