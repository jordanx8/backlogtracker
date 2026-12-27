import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { addMissing, historyFromCommits, readCommits } from './backfill-history.js'

test('follows the games file across both paths and stops once history exists', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'backfill-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd })
  const write = (path, data) => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true })
    writeFileSync(join(cwd, path), JSON.stringify(data))
  }
  const commit = () => { git('add', '-A'); git('commit', '-qm', 'c') }
  const games = status => [{ id: 1, title: 'A', status }]

  git('init', '-q')
  write('public/data/games.json', games('backlog')); commit()
  write('public/data/games.json', games('playing')); commit()
  rmSync(join(cwd, 'public'), { recursive: true })
  write('data/games.json', games('completed')); commit()
  write('data/games.json', games('shelved')); write('data/history.json', []); commit()

  const entries = historyFromCommits(readCommits(cwd))
  assert.deepEqual(entries.map(e => [e.from, e.to]), [['backlog', 'playing'], ['playing', 'completed']])
})

test('a second run adds nothing', () => {
  const commits = [
    { time: 1000, games: [{ id: 1, status: 'backlog' }, { id: 2, status: 'backlog' }] },
    { time: 2000, games: [{ id: 1, status: 'playing' }, { id: 2, status: 'playing' }] },
  ]
  const first = addMissing([], historyFromCommits(commits))
  assert.deepEqual(first.added.map(e => e.id), [2000, 2001])
  assert.deepEqual(addMissing(first.history, historyFromCommits(commits)).added, [])
})
