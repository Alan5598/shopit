import assert from 'node:assert/strict'
import express from 'express'
import { createServer } from 'node:http'
import test from 'node:test'
import { UptimeTrackerClient } from 'uptime-tracker-sdk'
import { createHeartbeatHandler } from './heartbeat.js'

async function listen(server) {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return server.address()
}

async function close(server) {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
}

test('scheduled job reports actual up/down heartbeats with duration and returns HTTP 200', async () => {
  const receivedHeartbeats = []
  const heartbeatServer = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1')
    receivedHeartbeats.push({
      method: req.method,
      status: url.searchParams.get('status'),
      durationMs: url.searchParams.get('duration_ms'),
      message: url.searchParams.get('msg'),
    })
    res.writeHead(204)
    res.end()
  })
  const heartbeatAddress = await listen(heartbeatServer)
  const uptimeTracker = new UptimeTrackerClient({
    apiKey: 'test-sdk-key',
    projectId: 'test-project-id',
    baseUrl: 'https://uptime.example.test',
    heartbeatUrl: `http://127.0.0.1:${heartbeatAddress.port}/heartbeat?token=test-heartbeat-secret`,
  })
  let shouldFail = false
  const clockValues = [100, 117, 200, 229]
  const app = express()
  app.get('/api/cron/uptime-heartbeat', createHeartbeatHandler({
    cronSecret: 'test-cron-secret',
    uptimeTracker,
    runJob: async () => {
      if (shouldFail) throw new Error('sensitive database details')
    },
    now: () => clockValues.shift(),
  }))
  const appServer = createServer(app)
  const appAddress = await listen(appServer)

  try {
    const url = `http://127.0.0.1:${appAddress.port}/api/cron/uptime-heartbeat`
    const headers = { Authorization: 'Bearer test-cron-secret' }

    const successResponse = await fetch(url, { headers })
    assert.equal(successResponse.status, 200)
    assert.deepEqual(await successResponse.json(), {
      status: 'up',
      durationMs: 17,
      heartbeat: 'sent',
    })

    shouldFail = true
    const failureResponse = await fetch(url, { headers })
    assert.equal(failureResponse.status, 200)
    assert.deepEqual(await failureResponse.json(), {
      status: 'down',
      durationMs: 29,
      heartbeat: 'sent',
      message: 'Scheduled database health check failed.',
    })
    assert.deepEqual(receivedHeartbeats, [
      { method: 'POST', status: 'up', durationMs: '17', message: null },
      {
        method: 'POST',
        status: 'down',
        durationMs: '29',
        message: 'Scheduled database health check failed.',
      },
    ])
    assert.equal(JSON.stringify(receivedHeartbeats).includes('sensitive database details'), false)
  } finally {
    await close(appServer)
    await close(heartbeatServer)
  }
})

test('heartbeat endpoint rejects requests without the matching cron secret', async () => {
  const app = express()
  app.get('/api/cron/uptime-heartbeat', createHeartbeatHandler({
    cronSecret: 'test-cron-secret',
    uptimeTracker: { sendHeartbeat: async () => {} },
    runJob: async () => {},
  }))
  const server = createServer(app)
  const address = await listen(server)

  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/cron/uptime-heartbeat`, {
      headers: { Authorization: 'Bearer wrong-secret' },
    })
    assert.equal(response.status, 401)
  } finally {
    await close(server)
  }
})

test('heartbeat delivery failure does not expose or replace the job failure', async () => {
  const app = express()
  app.get('/api/cron/uptime-heartbeat', createHeartbeatHandler({
    cronSecret: 'test-cron-secret',
    uptimeTracker: {
      sendHeartbeat: async () => {
        throw new Error('heartbeat secret token must not be logged')
      },
    },
    runJob: async () => {
      throw new Error('sensitive database details')
    },
  }))
  const server = createServer(app)
  const address = await listen(server)

  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/cron/uptime-heartbeat`, {
      headers: { Authorization: 'Bearer test-cron-secret' },
    })
    assert.equal(response.status, 502)
    const body = await response.json()
    assert.equal(body.status, 'down')
    assert.ok(Number.isInteger(body.durationMs) && body.durationMs >= 0)
    assert.equal(body.heartbeat, 'failed')
    assert.equal(body.message, 'Scheduled database health check failed.')
  } finally {
    await close(server)
  }
})
