import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TRILIUM_API } from '../lib/protocol.js'
import { makeRoutes } from '../lib/routes.js'
import { readConfig } from '../lib/store.js'

async function withSandbox(fn) {
  const sandbox = mkdtempSync(join(tmpdir(), 'dsh-trilium-routes-'))
  const previous = process.env.HOME
  process.env.HOME = sandbox
  try {
    await fn()
  } finally {
    process.env.HOME = previous
    rmSync(sandbox, { recursive: true, force: true })
  }
}

function fakeRequest(method, body) {
  return {
    method,
    socket: { remoteAddress: '127.0.0.1' },
    headers: {},
    async *[Symbol.asyncIterator]() {
      yield Buffer.from(JSON.stringify(body))
    },
  }
}

function captureResponse() {
  const state = {}
  return {
    res: {
      writeHead(status) {
        state.status = status
      },
      end(payload) {
        state.body = String(payload)
      },
    },
    state,
  }
}

test('connection-test failure returns 200 with the real probe error', async () => {
  await withSandbox(async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = async (url) => {
      calls.push(String(url))
      throw new Error('upstream unreachable')
    }
    try {
      const route = makeRoutes({ etapi: {} }).find(entry => entry.path === TRILIUM_API.test)
      assert.ok(route)
      const { res, state } = captureResponse()
      await route.handler(fakeRequest('POST', {
        baseUrl: 'https://example.invalid/etapi',
        token: 'test-token',
      }), res)

      assert.equal(calls.length, 1)
      assert.equal(calls[0], 'https://example.invalid/etapi/app-info')
      assert.equal(state.status, 200)
      const body = JSON.parse(state.body)
      assert.equal(body.result.ok, false)
      assert.match(body.result.error, /upstream unreachable/)
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})

test('saving the memory switch notifies the host and persists the value', async () => {
  await withSandbox(async () => {
    const changes = []
    const route = makeRoutes({
      etapi: {},
      onMemoryEnabledChange: enabled => changes.push(enabled),
    }).find(entry => entry.path === TRILIUM_API.config)
    assert.ok(route)

    const { res, state } = captureResponse()
    await route.handler(fakeRequest('PUT', { memoryEnabled: false }), res)

    assert.equal(state.status, 200)
    assert.deepEqual(changes, [false])
    assert.equal(readConfig().memoryEnabled, false)
    assert.equal(JSON.parse(state.body).config.memoryEnabled, false)
  })
})
