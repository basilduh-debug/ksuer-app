// An error that should reach the client with a specific HTTP status,
// for example: throw new HttpError(409, 'That username is taken')
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

// Express calls this for any error thrown in a route (Express 5 also
// catches errors from async routes). Known HttpErrors are sent as they are.
// Anything else is a bug: log it, and send a generic message so internal
// details (SQL, file paths) never leak to the client.
export function errorHandler(err, req, res, next) {
  // Request body that isn't valid JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' })
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details })
  }

  console.error(err)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
}
