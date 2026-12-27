import { test } from 'node:test'
import assert from 'node:assert/strict'
import { diaryDays, statusEvents, stripDerived } from './library.js'

test('stripDerived removes display-only fields and keeps the rest', () => {
  const shown = { id: 1, title: 'Hades', status: 'playing', tags: ['Action'], journalCount: 1, journal: { 1: [] } }
  assert.deepEqual(stripDerived(shown), { id: 1, title: 'Hades', status: 'playing', tags: ['Action'] })
  assert.equal(shown.journalCount, 1, 'the object on screen is left alone')
})

const at = new Date(2026, 11, 27, 23, 30).getTime()
const collection = (status) => ({ id: 2, status: 'backlog', includedGames: [{ title: 'Mega Man 2', status }] })

test('a changed status is recorded with the local date', () => {
  assert.deepEqual(statusEvents({ id: 1, status: 'playing' }, { id: 1, status: 'completed' }, at),
    [{ id: at, gameId: 1, subGame: null, from: 'playing', to: 'completed', date: '2026-12-27' }])
})

test('an unchanged status or a DLC check-off records nothing', () => {
  const before = { id: 1, status: 'playing', dlc: [{ title: 'DLC', done: false }] }
  assert.deepEqual(statusEvents(before, { ...before, rating: 5, dlc: [{ title: 'DLC', done: true }] }, at), [])
})

test('a game inside a collection is recorded by title', () => {
  const [event] = statusEvents(collection('playing'), collection('completed'), at)
  assert.equal(event.subGame, 'Mega Man 2')
  assert.equal(event.from, 'playing')
})

test('a renamed or new title inside a collection records nothing', () => {
  const after = { ...collection('completed'), includedGames: [{ title: 'Mega Man II', status: 'completed' }] }
  assert.deepEqual(statusEvents(collection('playing'), after, at), [])
})

test('the diary interleaves by day, newest first, and can show status only', () => {
  const games = [{ id: 1 }]
  const journal = { 1: [{ id: 20, date: '2026-12-02', text: 'b' }, { id: 5, date: '2026-12-01', text: 'a' }], 99: [{ id: 1, date: '2026-12-03' }] }
  const history = [{ id: 10, gameId: 1, date: '2026-12-02' }, { id: 30, gameId: 99, date: '2026-12-03' }]
  const ids = opts => diaryDays(games, journal, history, opts).map(d => [d.date, d.items.map(i => i.id)])
  assert.deepEqual(ids(), [['2026-12-02', [20, 10]], ['2026-12-01', [5]]])
  assert.deepEqual(ids({ view: 'status' }), [['2026-12-02', [10]]])
})

test('the completed view lists only changes to Completed, including inside collections', () => {
  const event = (id, to, subGame = null) => ({ id, gameId: 1, subGame, from: 'playing', to, date: '2026-12-02' })
  const history = [event(1, 'completed'), event(2, 'shelved'), event(3, 'completed', 'Mega Man 2')]
  const journal = { 1: [{ id: 4, date: '2026-12-02', text: 'x' }] }
  const [day] = diaryDays([{ id: 1 }], journal, history, { view: 'completed' })
  assert.deepEqual(day.items.map(i => i.id), [3, 1])
})
