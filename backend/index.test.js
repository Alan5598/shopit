import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import test from 'node:test'
import dispatch from '../api/dispatch.js'

test('Vercel dispatcher forwards nested API paths without requiring database configuration', async () => {
  const server = createServer(dispatch)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

  try {
    const address = server.address()
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/dispatch?__vercel_api_path=health/live`,
    )
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { status: 'ok' })
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }
})
