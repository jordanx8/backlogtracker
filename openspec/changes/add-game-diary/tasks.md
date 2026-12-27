# Tasks

## 1. Store and sync history

- [x] 1.1 Merge history entries by id in `src/sync/merge.js`, treating a missing history as empty; verify with merge tests for additions on both sides, a re-dated entry and a deletion
- [x] 1.2 Load, cache and commit `data/history.json` in `src/sync/engine.js` and `src/api/storage.js`; verify with engine tests for a repository and a cached device with no history
- [x] 1.3 Name the affected games in commit messages when only history changes (`src/sync/summary.js`); verify with summary tests

## 2. Record changes

- [x] 2.1 Add a function in `src/library.js` that returns the entries for a game's before and after; verify with tests for a changed status, an unchanged status, a game inside a collection, a renamed title and a DLC check-off
- [x] 2.2 Call it from `updateGame` and `updateIncludedStatus` in `src/App.jsx`, and remove a game's entries in `deleteGame`; verify in the dev app that each change in the spec adds or removes the expected entries

## 3. Diary view

- [x] 3.1 Turn the Journal tab into the Diary with status and journal entries in one day-grouped timeline; verify ordering, journal actions and the empty state in the browser
- [x] 3.2 Add the "status only" switch; verify that journal entries and days without status changes are hidden
- [x] 3.3 Add date editing and deletion for status entries; verify the entry moves or disappears and the game's status is unchanged
- [x] 3.4 Add the completed view; verify with a test that only changes to Completed are listed, and in the browser

## 4. Import past changes

- [x] 4.1 Write `scripts/backfill-history.js` with a dry run that prints what it would add; verify with tests for both data paths, skipping commits that have history, and a second run adding nothing
- [x] 4.2 Describe the Diary and the import in the README; verify the documented dry-run command runs as written

## 5. Integration

- [x] 5.1 Run `npm test`, `npm run lint` and `npm run build`; verify no failures or new warnings

## Workflow follow-up

- Deploy, reload open devices, run the import, review its output, then commit and push `data/history.json`.
