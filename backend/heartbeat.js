export function createHeartbeatHandler({ cronSecret, uptimeTracker, runJob, now = Date.now }) {
  return async function heartbeatHandler(req, res, next) {
    if (!cronSecret) {
      return res.status(503).json({ message: 'Cron authentication is not configured.' })
    }
    if (req.get('authorization') !== `Bearer ${cronSecret}`) {
      return res.status(401).json({ message: 'Unauthorized.' })
    }
    if (!uptimeTracker) {
      return res.status(503).json({ message: 'UpTimeTracker heartbeat is not configured.' })
    }

    const startedAt = now()
    let status = 'up'
    let jobError
    let failureMessage

    try {
      await runJob()
    } catch (error) {
      jobError = error
      status = 'down'
      failureMessage = 'Scheduled database health check failed.'
    }

    const durationMs = Math.max(0, now() - startedAt)
    const heartbeat = { status, durationMs }
    if (failureMessage) heartbeat.message = failureMessage

    try {
      await uptimeTracker.sendHeartbeat(heartbeat)
    } catch {
      console.error('Could not send the UpTimeTracker heartbeat.')
      if (jobError) return next(jobError)
      return res.status(502).json({
        status,
        durationMs,
        heartbeat: 'failed',
        ...(failureMessage ? { message: failureMessage } : {}),
      })
    }

    if (jobError) return next(jobError)

    return res.status(200).json({
      status,
      durationMs,
      heartbeat: 'sent',
      ...(failureMessage ? { message: failureMessage } : {}),
    })
  }
}
