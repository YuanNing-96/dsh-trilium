import { test } from 'node:test'
import assert from 'node:assert/strict'
import { triliumRememberTool } from '../lib/tools-memory.js'

/** Minimal ETAPI stub that records createNote payloads. */
function makeEtapi(calls) {
  return {
    createNote: async (payload) => {
      calls.push(payload)
      return { note: { noteId: 'note-1', title: payload.title }, branch: { parentNoteId: payload.parentNoteId } }
    },
    createAttribute: async () => {},
  }
}

const getConfig = () => ({ memoryNoteId: 'memory-dir' })

test('trilium_remember defaults to a text note', async () => {
  const calls = []
  const tool = triliumRememberTool(makeEtapi(calls), getConfig)
  await tool.execute({ title: 't', content: 'c' })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].type, 'text')
  assert.equal(calls[0].mime, undefined)
})

test('trilium_remember passes through code + markdown mime', async () => {
  const calls = []
  const tool = triliumRememberTool(makeEtapi(calls), getConfig)
  await tool.execute({ title: 't', content: '# c', type: 'code', mime: 'text/x-markdown' })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].type, 'code')
  assert.equal(calls[0].mime, 'text/x-markdown')
})

test('trilium_remember rejects unknown note types', async () => {
  const calls = []
  const tool = triliumRememberTool(makeEtapi(calls), getConfig)
  await assert.rejects(tool.execute({ title: 't', content: 'c', type: 'markdown' }))
  assert.equal(calls.length, 0)
})
