#!/usr/bin/env node
/**
 * One-time import of past status changes into data/history.json, from the
 * commits that changed the games file. Run it once, after the version with the
 * Diary is deployed: running it again restores imported entries you deleted.
 *
 *   node scripts/backfill-history.js --dry-run   # print what it would add
 *   node scripts/backfill-history.js             # write data/history.json
 */

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { statusEvents } from '../src/library.js'
import { serialize } from '../src/sync/engine.js'

// The games file moved from public/data/ to data/
const GAMES_PATHS  = ['data/games.json', 'public/data/games.json']
const HISTORY_PATH = 'data/history.json'

/**
 * Commits that changed the games file, oldest first. Stops short of commits
 * that already have a history file: the app was recording by then.
 */
export function readCommits(cwd) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
  const show = (spec) => { try { return git('show', spec) } catch { return null } }

  return git('log', '--first-parent', '--reverse', '--format=%H %ct', '--', ...GAMES_PATHS)
    .split('\n')
    .filter(Boolean)
    .flatMap(line => {
      const [sha, seconds] = line.split(' ')
      if (show(`${sha}:${HISTORY_PATH}`) !== null) return []
      const text = GAMES_PATHS.map(p => show(`${sha}:${p}`)).find(t => t !== null)
      try {
        return [{ time: Number(seconds) * 1000, games: JSON.parse(text) }]
      } catch {
        return []   // the file was deleted or unreadable in this commit
      }
    })
}

/** History entries for every status difference between successive commits. */
export function historyFromCommits(commits) {
  const last    = new Map()
  const entries = []
  for (const { time, games } of commits) {
    let position = 0
    for (const game of games) {
      for (const event of statusEvents(last.get(game.id), game, time)) {
        entries.push({ ...event, id: time + position++ })
      }
      last.set(game.id, game)
    }
  }
  return entries
}

/** `existing` plus the imported entries it does not have yet. */
export function addMissing(existing, imported) {
  const known = new Set(existing.map(e => e.id))
  const added = imported.filter(e => !known.has(e.id))
  return { added, history: [...existing, ...added] }
}

function main(cwd, dryRun) {
  const file     = join(cwd, HISTORY_PATH)
  const existing = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
  const { added, history } = addMissing(existing, historyFromCommits(readCommits(cwd)))

  // Titles for the printout only
  const games = JSON.parse(readFileSync(join(cwd, GAMES_PATHS[0]), 'utf8'))
  const titles = new Map(games.map(g => [g.id, g.title]))
  for (const e of added) {
    console.log(`${e.date}  ${e.subGame ?? titles.get(e.gameId) ?? `(deleted game ${e.gameId})`}: ${e.from} → ${e.to}`)
  }

  if (dryRun) console.log(`\n${added.length} entries would be added. Nothing was written.`)
  else {
    if (added.length) writeFileSync(file, serialize(history))
    console.log(`\n${added.length} entries added to ${HISTORY_PATH}.`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.cwd(), process.argv.includes('--dry-run'))
}
