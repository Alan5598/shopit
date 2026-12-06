import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import test from 'node:test'
import app from '../api/[...path].js'

test('Vercel API entry serves liveness without requiring database configuration', async () => {
  const server = createServer(app)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

  try {
    const address = server.address()
    const response = await fetch(`http://127.0.0.1:${address.port}/api/health/live`)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { status: 'ok' })
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }
})
