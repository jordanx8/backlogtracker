import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stripDerived } from './library.js'

test('stripDerived removes display-only fields and keeps the rest', () => {
  const shown = { id: 1, title: 'Hades', status: 'playing', tags: ['Action'], journalCount: 1, journal: { 1: [] } }
  assert.deepEqual(stripDerived(shown), { id: 1, title: 'Hades', status: 'playing', tags: ['Action'] })
  assert.equal(shown.journalCount, 1, 'the object on screen is left alone')
})
