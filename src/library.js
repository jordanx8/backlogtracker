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
