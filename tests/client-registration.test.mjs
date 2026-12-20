import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import vm from 'node:vm'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const req = createRequire(import.meta.url)

/** Evaluate the built browser bundle with the loader globals it expects. */
function loadBundle() {
  let definition
  const sandbox = {
    console,
    window: {
      __ModuleLoader__: {
        load(loaded) {
          definition = loaded
        },
      },
    },
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'), sandbox)

  assert.ok(definition, 'bundle did not call window.__ModuleLoader__.load')
  assert.equal(definition.id, 'dsh-trilium')
  return definition.factory((id) => {
    if (id === 'react') return req('react')
    if (id === 'react/jsx-runtime') return req('react/jsx-runtime')
    throw new Error('unexpected client runtime import: ' + id)
  })
}

test('browser bundle mounts the plugin-page configuration card', () => {
  const loaded = loadBundle()
  assert.equal(typeof loaded.apply, 'function')
  assert.deepEqual(Array.from(loaded.inject), ['slots', 'locale'])

  const registrations = []
  const ctx = {
    effect(fn) {
      return fn()
    },
    locale: {
      register() {
        return () => {}
      },
    },
    slots: {
      inject(name, callback) {
        assert.equal(name, 'plugins.bundle.config')
        return callback()
      },
      register(options, component) {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }

  loaded.apply(ctx)

  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].options.name, 'plugins.bundle.config')
  assert.equal(registrations[0].options.key, 'dsh-trilium')
  assert.equal(registrations[0].options.locale, 'dsh-trilium')
  assert.equal(typeof registrations[0].component, 'function')
})
