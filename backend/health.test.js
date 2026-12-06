import assert from 'node:assert/strict'
import test from 'node:test'
import { getReadinessResponse } from './health.js'

test('readiness reports success when MongoDB is connected', () => {
  assert.deepEqual(getReadinessResponse({ readyState: 1 }), {
    statusCode: 200,
    body: { status: 'ok', checks: { database: 'ok' } },
  })
})

test('readiness reports unavailable when MongoDB is disconnected', () => {
  assert.deepEqual(getReadinessResponse({ readyState: 0 }), {
    statusCode: 503,
    body: { status: 'not_ready', checks: { database: 'unavailable' } },
  })
})
