/** Helpers for the library records that are saved to data/. */

/**
 * The UI attaches `journalCount` and the whole `journal` map to each game for
 * display. Strip them before a game goes back into state, or they get saved.
 */
export function stripDerived(game) {
  const stored = { ...game }
  delete stored.journalCount
  delete stored.journal
  return stored
}

const includedStatus = item => (typeof item === 'string' ? 'backlog' : item.status ?? (item.done ? 'completed' : 'backlog'))
const includedTitle  = item => (typeof item === 'string' ? item : item.title)

/** Local calendar date as YYYY-MM-DD. */
export function localDate(time) {
  const d = new Date(time)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * History entries for the status changes between two versions of a game,
 * including games inside a collection (matched by title).
 */
export function statusEvents(before, after, now = Date.now()) {
  if (!before || !after) return []
  const changes = []
  if (before.status !== after.status) changes.push({ subGame: null, from: before.status, to: after.status })

  const previous = new Map((before.includedGames ?? []).map(i => [includedTitle(i), includedStatus(i)]))
  for (const item of after.includedGames ?? []) {
    const subGame = includedTitle(item)
    const from = previous.get(subGame), to = includedStatus(item)
    if (from !== undefined && from !== to) changes.push({ subGame, from, to })
  }

  return changes.map((c, i) => ({ id: now + i, gameId: after.id, ...c, date: localDate(now) }))
}

/**
 * The diary timeline: status changes and journal entries grouped by day,
 * newest first. Entries of games no longer in the library are left out.
 * `view` is 'all', 'status' (no journal entries) or 'completed' (completions only).
 */
export function diaryDays(games, journal, history, { view = 'all' } = {}) {
  const byId = new Map(games.map(g => [String(g.id), g]))
  const items = []

  for (const event of history) {
    if (view === 'completed' && event.to !== 'completed') continue
    const game = byId.get(String(event.gameId))
    if (game) items.push({ kind: 'status', ...event, game })
  }

  if (view === 'all') {
    // Sub-game journals are keyed `${gameId}:${subGameTitle}`
    for (const [key, entries] of Object.entries(journal)) {
      const [gameId, subGame = null] = key.split(/:(.*)/s)
      const game = byId.get(gameId)
      if (!game) continue
      for (const entry of entries ?? []) items.push({ kind: 'journal', ...entry, game, subGame })
    }
  }

  // Same day: most recently created first
  items.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  const days = []
  for (const item of items) {
    if (days.at(-1)?.date !== item.date) days.push({ date: item.date, items: [] })
    days.at(-1).items.push(item)
  }
  return days
}
