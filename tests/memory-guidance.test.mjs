import { test } from 'node:test'
import assert from 'node:assert/strict'
import { triliumGuidance } from '../lib/memory.js'

test('memory guidance is removed when the memory switch is off', () => {
  const enabled = triliumGuidance(true)
  const disabled = triliumGuidance(false)

  assert.match(enabled, /trilium_remember/)
  assert.match(enabled, /trilium_recall/)
  assert.match(enabled, /记忆规则/)

  assert.doesNotMatch(disabled, /trilium_remember/)
  assert.doesNotMatch(disabled, /trilium_recall/)
  assert.doesNotMatch(disabled, /记忆规则/)
  assert.doesNotMatch(disabled, /Agent笔记/)

  assert.match(disabled, /trilium_search/)
  assert.match(disabled, /trilium_weekly_report/)
})
