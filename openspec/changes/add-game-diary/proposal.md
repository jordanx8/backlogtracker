# Proposal

## Why

A game only stores its current status, so changing it loses when it was started, completed or shelved. The owner wants a diary that shows these changes in order, alongside what they wrote in their journals.

## What Changes

- Record every status change made in the app, with the date, for games and for games inside a collection.
- Add a Diary tab that shows status changes and journal entries in one timeline, newest first, grouped by day.
- Add a switch in the Diary to show only status changes, or only completions.
- Let the owner change the date of a status entry or delete it.
- Replace the Journal tab with the Diary tab.
- Import past status changes from the repository's commit history, once.

Not included: DLC check-offs and newly added games do not appear in the diary.

## Capabilities

### New Capabilities
- `game-diary`: Recording game status changes, showing them with journal entries as a dated timeline, correcting entries, and keeping the record across devices.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. -->

## Impact

- **Data**: a new `data/history.json`. `games.json` and `journal.json` keep their format.
- **Code**: `src/App.jsx`, `src/library.js`, `src/sync/` (engine, merge, summary), `src/api/storage.js`, and `src/components/AllJournal.jsx` (becomes the Diary).
- **New code**: a one-time import script in `scripts/`.
- **Unchanged**: the "Add game from IGDB" workflow.
