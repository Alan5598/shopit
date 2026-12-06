export function getReadinessResponse(connection) {
  const databaseReady = connection.readyState === 1
  return {
    statusCode: databaseReady ? 200 : 503,
    body: {
      status: databaseReady ? 'ok' : 'not_ready',
      checks: { database: databaseReady ? 'ok' : 'unavailable' },
    },
  }
}
