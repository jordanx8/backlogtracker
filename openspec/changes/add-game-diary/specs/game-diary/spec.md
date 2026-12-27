# Spec Delta

## Purpose

Keeps a dated record of when games changed status and shows it, together with journal entries, as a diary of the owner's play history.

## ADDED Requirements

### Requirement: Record status changes
The app SHALL record each change of a game's status made in the app, with the game, the previous status, the new status and the local date.

#### Scenario: Marking a game complete
- **WHEN** the owner changes a game from Playing to Completed
- **THEN** the diary gains an entry for that game, dated today, showing it was completed

#### Scenario: Moving from the wishlist
- **WHEN** the owner adds a wishlist game to the collection
- **THEN** the diary gains an entry for the change from Wishlist to Not Started

#### Scenario: Game inside a collection
- **WHEN** the owner changes the status of a game inside a collection
- **THEN** the diary gains an entry naming both the collection and that game

#### Scenario: Edit without a status change
- **WHEN** the owner saves an edit that leaves the status as it was
- **THEN** no diary entry is added

#### Scenario: New game or DLC
- **WHEN** a game is added to the library, or a DLC item is checked off
- **THEN** no diary entry is added

### Requirement: Show one timeline
The app SHALL provide a Diary tab, in place of the Journal tab, listing status changes and journal entries together, grouped by day, newest first.

#### Scenario: Same day
- **WHEN** a day has both a status change and a journal entry
- **THEN** both appear under that day's heading, the most recently created first

#### Scenario: Journal actions remain
- **WHEN** the owner views a journal entry in the Diary
- **THEN** they can open that game's journal or delete the entry, as they could in the Journal tab

#### Scenario: Nothing recorded
- **WHEN** there are no status changes or journal entries
- **THEN** the Diary says it is empty

### Requirement: Show only status changes
The Diary SHALL let the owner switch between everything and status changes only, showing everything when first opened.

#### Scenario: Status only
- **WHEN** the owner chooses to show status changes only
- **THEN** journal entries are hidden, along with days that have no status change

### Requirement: Show only completions
The Diary SHALL offer a view that lists only changes to Completed, including those of games inside collections.

#### Scenario: Completed view
- **WHEN** the owner chooses the completed view
- **THEN** only changes to Completed are listed, along with the days that have one

### Requirement: Correct status entries
The app SHALL let the owner change the date of a status entry or delete it, without changing the game's current status.

#### Scenario: Finished earlier
- **WHEN** the owner sets a completion entry's date to last week
- **THEN** the entry appears under that day

#### Scenario: Misclick
- **WHEN** the owner deletes a status entry
- **THEN** it is removed from the Diary and the game keeps its status

### Requirement: Remove history with its game
Deleting a game SHALL delete its status entries, including those of games inside it.

#### Scenario: Delete a game
- **WHEN** the owner deletes a game that has diary entries
- **THEN** none of its entries remain in the Diary

### Requirement: Keep history across devices
Status entries SHALL be saved to the repository with the rest of the library and merged when devices have made different edits.

#### Scenario: Two devices
- **WHEN** each of two devices records a different status change and both save
- **THEN** the saved diary contains both

#### Scenario: Data from before the diary
- **WHEN** the app opens with no status history in the repository or on the device
- **THEN** it loads normally with an empty status history

### Requirement: Import past status changes
A one-time import SHALL add the status changes found in the repository's commit history, dated by commit, without duplicating entries the app already recorded.

#### Scenario: Import
- **WHEN** the import runs on a repository whose history shows a game changing from Playing to Completed
- **THEN** the diary contains that entry, dated by that commit

#### Scenario: Run twice
- **WHEN** the import is run again
- **THEN** no duplicate entries are added
