import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'
import { TRILIUM_API } from '../lib/protocol.js'
import { readConfig, writeConfig } from '../lib/store.js'

async function withSandbox(fn) {
  const sandbox = mkdtempSync(join(tmpdir(), 'dsh-trilium-host-'))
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

test('host hides and restores the memory tools when the switch changes', async () => {
  await withSandbox(async () => {
    const config = readConfig()
    config.autoInject = false
    writeConfig(config)

    const activeTools = new Map()
    const sections = []
    const routes = []
    const ctx = {
      effect(fn) {
        return fn()
      },
      tools: {
        register(tool) {
          activeTools.set(tool.name, tool)
          return () => activeTools.delete(tool.name)
        },
      },
      systemPrompt: {
        section(options) {
          sections.push(options)
          return () => {}
        },
      },
      webServer: {
        register(route) {
          routes.push(route)
          return () => {}
        },
      },
    }

    apply(ctx, { enabled: true, announceToAgent: true })
    assert.equal(activeTools.size, 20)
    assert.ok(activeTools.has('trilium_remember'))
    assert.ok(activeTools.has('trilium_recall'))

    const route = routes.find(entry => entry.path === TRILIUM_API.config)
    assert.ok(route)

    // Enable auto-injection without changing the master switch first; then
    // turning the master switch off must suppress the index even though
    // autoInject is true.
    const autoInject = captureResponse()
    await route.handler(fakeRequest('PUT', { autoInject: true }), autoInject.res)
    assert.equal(autoInject.state.status, 200)

    const off = captureResponse()
    await route.handler(fakeRequest('PUT', { memoryEnabled: false }), off.res)
    assert.equal(off.state.status, 200)
    assert.equal(activeTools.size, 18)
    assert.equal(activeTools.has('trilium_remember'), false)
    assert.equal(activeTools.has('trilium_recall'), false)
    assert.ok(activeTools.has('trilium_weekly_report'))

    const announcement = sections.find(section => section.name === 'plugin:dsh-trilium')
    assert.ok(announcement)
    const announcementText = typeof announcement.text === 'function' ? announcement.text() : announcement.text
    assert.match(announcementText, /trilium_search/)
    assert.doesNotMatch(announcementText, /trilium_remember/)

    const memoryIndex = sections.find(section => section.name === 'plugin:dsh-trilium:memory-index')
    assert.ok(memoryIndex)
    assert.equal(memoryIndex.text(), '')

    const on = captureResponse()
    await route.handler(fakeRequest('PUT', { memoryEnabled: true }), on.res)
    assert.equal(on.state.status, 200)
    assert.equal(activeTools.size, 20)
    assert.ok(activeTools.has('trilium_remember'))
    assert.ok(activeTools.has('trilium_recall'))
  })
})
