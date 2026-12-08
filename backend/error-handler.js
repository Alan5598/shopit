export function createApiErrorHandler(uptimeTracker) {
  return async function apiErrorHandler(error, _req, res, _next) {
    void _next
    if (error?.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Request body must contain valid JSON.' })
    }
    if (error?.type === 'entity.too.large') {
      return res.status(413).json({ message: 'Request body is too large.' })
    }
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An account with that email already exists.' })
    }
    if (error?.status) {
      if (error.status >= 500) {
        console.error(error)
        await reportException(uptimeTracker, error)
      }
      return res.status(error.status).json({ message: error.message })
    }
    console.error(error)
    await reportException(uptimeTracker, error)
    return res.status(500).json({ message: 'An unexpected server error occurred.' })
  }
}

async function reportException(uptimeTracker, error) {
  if (!uptimeTracker) return
  try {
    await uptimeTracker.captureException(error)
  } catch {
    console.error('Failed to send an event to UpTimeTracker.')
  }
}
