# Design

## Context

The library is `{ games, journal }`, saved by `src/sync/engine.js` as two files in one commit and three-way merged by `src/sync/merge.js`. Status changes happen in two App handlers: `updateGame` (edit modal and "Add to Collection") and `updateIncludedStatus` (games inside a collection). See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Record changes where they happen, in a form that merges as safely as the journal.

**Non-Goals:**
- Rebuilding history from git while the app runs.
- Recording DLC check-offs or game additions.
- Adding status entries by hand.

## Decisions

### A third data file
`data/history.json` holds a flat array of `{ id, gameId, subGame, from, to, date }`. `id` is a millisecond timestamp, `subGame` is null or a title, and `date` is local `YYYY-MM-DD`, as in the journal.

- A `history` array on each game was rejected: merge compares arrays as whole values, so two devices could lose entries.
- Entries inside `journal.json` were rejected: they would inflate journal counts and every journal reader would have to filter them.

History merges by `id`, using the same rules as journal entries.

### Record in the app's handlers
A pure function in `src/library.js` compares a game before and after and returns the entries. The handlers call it outside the React state updater, so an updater that runs twice cannot record twice. Inside a collection, games are matched by title: a renamed or new title records nothing.

- Detecting changes in the sync engine at save time was rejected: several changes within one autosave would collapse into one.

### The Diary replaces the Journal tab
`AllJournal.jsx` becomes the Diary. Within a day, entries sort by `id`, newest first. The view switch (everything, status only, completed) is view state and is not saved.

### One-time import script
`scripts/backfill-history.js` walks the commits of `data/games.json` and the older `public/data/games.json`, and writes entries for status differences between versions.

- It skips commits whose tree already contains `data/history.json`, because the app was recording by then.
- Ids come from the commit time plus a position within the commit, so a second run adds nothing.
- Dates are the commit time in the local time zone of the machine running it.

## Risks / Trade-offs

- [Old tabs still running the previous version record nothing] → reload open devices after deploying.
- [Imported entries include corrections and misclicks, and dates are when saved] → entries can be re-dated or deleted.
- [Changes made before October 10 or never committed cannot be recovered] → accepted.
- [Re-running the import would restore imported entries the owner deleted] → run it once; the README says so.

## Migration Plan

1. Deploy the app. A missing `history.json` reads as empty.
2. Reload open devices.
3. Run the import on an up-to-date checkout, review the output, commit and push.

Rollback: revert the app commit. `history.json` is ignored by the previous version.
