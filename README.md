# Backlog Tracker

A personal video game backlog tracker built with React and Vite. Keep track of what you own, what you're playing, and what you've finished, with a journal for each game and stats about your collection.

## Features

- **Game library** – add, edit, and remove games with status, system, genre, franchise, and ownership info
- **Filtering and sorting** – filter by status, system, genre, franchise, ownership, or text search
- **Add from IGDB** – a GitHub Actions workflow finds a game on IGDB from the title and system you enter, and adds it with cover art, details and main-story time to beat
- **Included games** – track individual games inside collections/bundles with a done checkbox
- **Journal** – per-game notes
- **Diary** – status changes and journal entries in one dated timeline, with status-only and completed views
- **Stats page** – overview of your collection
- **Random picker** – can't decide what to play next? Let the app choose
- **Stored in GitHub** – the library is JSON in this repo, loaded and autosaved through the GitHub API, so every change is a commit
- **Use it anywhere** – hosted on GitHub Pages, editable from any device, with changes from different devices merged automatically

## Tech Stack

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/) (with `@vitejs/plugin-react`)
- [oxlint](https://oxc.rs/docs/guide/usage/linter) for linting, `node --test` for unit tests
- No server and no other services – data is read and written with the GitHub API, and IGDB lookups run in GitHub Actions ([`scripts/add-game.js`](scripts/add-game.js))

## Who Can See and Change It

- **Changing the library** requires a GitHub token that can write to this repository. You sign in by pasting one; it is stored only on that device. Nobody else can save changes.
- **Viewing the site** without a token shows only the sign-in screen.
- **The data itself is public**: this is a public repository, so anyone can read `data/games.json` and `data/journal.json` on GitHub. The sign-in screen keeps casual visitors to the site out; it does not make the data secret.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 24 or newer, and npm
- A GitHub fine-grained token for this repository (the app's sign-in screen explains how to create one): **Only select repositories → this repo**, **Repository permissions → Contents: Read and write**

### Install and configure

```bash
npm install
```

Create `.env.local` (see [`.env.example`](.env.example)). None of these values are secret:

```env
VITE_GITHUB_OWNER=your-github-username
VITE_GITHUB_REPO=backlogtracker
VITE_GITHUB_BRANCH=main
```

> Never put the IGDB client secret in a `VITE_*` variable: Vite copies those into the published JavaScript. It belongs only in the GitHub Actions secrets (see [Adding games from IGDB](#adding-games-from-igdb)).

### Run the app

```bash
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173) and sign in with your token. Local development uses the real repository, so edits you make locally are committed too.

## Available Scripts

| Command           | Description                                   |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the Vite dev server                     |
| `npm run build`   | Create a production build in `dist/`          |
| `npm run preview` | Serve the production build locally            |
| `npm run lint`    | Lint the source with oxlint                   |
| `npm test`        | Run the unit tests (sync, merge, GitHub client, IGDB matching) |

## Deploying

### GitHub Pages

1. In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Optional: in **Settings → Secrets and variables → Actions → Variables**, set `VITE_GITHUB_OWNER`, `VITE_GITHUB_REPO` or `VITE_GITHUB_BRANCH`. They default to this repository and `main`.
3. Push to `main` (or run the **Deploy to GitHub Pages** workflow by hand). The site is published at `https://<owner>.github.io/backlogtracker/`.

The workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) runs the tests, builds and deploys. It skips commits that only touch `data/`, so autosaves don't trigger deploys.

## Adding Games from IGDB

IGDB can't be called from a browser (it blocks cross-site requests, and its secret would be public), so the app has no IGDB search. Instead, a workflow looks the game up and adds it.

### One-time setup

1. Create an application in the [Twitch Developer Console](https://dev.twitch.tv/console) to get an IGDB **Client ID** and **Client Secret**.
2. In the repository's **Settings → Secrets and variables → Actions → Secrets**, add `IGDB_CLIENT_ID` and `IGDB_CLIENT_SECRET`.

### Adding a game

1. Open **Actions → Add game from IGDB → Run workflow**. The app's **Add from IGDB** button opens it. This is the only way to add a single game; the app itself only edits games. It works from a phone too.
2. Fill in the form:

   | Field | Notes |
   | ----- | ----- |
   | **Game title** | Required |
   | **System** | Required. The search only considers games IGDB lists for this system |
   | **System name, if you chose Other** | For systems not in the list |
   | **Status**, **Ownership** | Saved on the new game |
   | **Release year** | Optional. Picks the right one when several games share a title |
   | **IGDB ID** | Optional. Skips the search and uses this exact game |
   | **Preview only** | Shows what it would add, without adding it |

3. Run it. About a minute later the game is committed to `data/games.json`, and the app shows it when you switch back to it.

How the match is chosen:

- **Only your system.** Every search is limited to games IGDB lists for the system you picked. The workflow looks your system up by name on IGDB, and the summary shows which IGDB platform it used. Games only on other systems are never chosen or listed. A system typed under "Other" isn't an IGDB platform, so that search isn't limited.
- **First search:** 20 results. If one has the exact title (ignoring case, punctuation and accents), it's used. When several do, the release year you entered decides.
- **Wider search,** only if the first one isn't confident: 200 results, plus a search for games whose name contains every word you typed. That finds "The Legend of Zelda: Tears of the Kingdom" from "Zelda Tears of the Kingdom".
- **Confident** means an exact title, or exactly one result containing every word you typed (ignoring "the", "of", "a", "an" and "and"; a release year narrows these too).
- **Otherwise the run fails without changing anything** and lists the closest games on your system with their IGDB IDs. Re-run with the right ID, or add the release year. If nothing is listed for your system but IGDB has the exact title elsewhere, the summary says which systems IGDB lists it for and gives its ID, in case IGDB's platform data is incomplete.

Every run's summary shows which game was picked, and whether the wider search found it.

If the game is already in your library (same IGDB game, or same title and system), the run refreshes its IGDB details instead of adding a copy. Your status, ownership, rating, notes and checked-off DLC stay as they were.

### Running it locally

```bash
IGDB_CLIENT_ID=… IGDB_CLIENT_SECRET=… GITHUB_TOKEN=<your app token> GITHUB_REPOSITORY=jordanx8/backlogtracker \
  node scripts/add-game.js --title "Hades" --system PC --status playing --preview
```

Drop `--preview` to commit. Other flags: `--ownership`, `--year`, `--igdb-id`, `--other-system`.

## How Data Is Stored

Your library lives in three JSON files in this repository:

- `data/games.json`
- `data/journal.json`
- `data/history.json` – the dated status changes shown in the Diary

They are not part of the website build. The app reads and writes them with the GitHub API:

1. **On open** – the app shows what this device has cached, then loads the latest commit on the branch.
2. **On every change** – the change is kept on the device straight away. About 5 seconds after you stop editing, all pending changes are saved as **one commit** with a message like `Update library: edit Pragmata (status); add Hades`. The header shows Saved, Saving…, Unsaved changes, Offline or Save failed.
3. **When you leave** the tab, the app tries to save immediately. Anything not saved stays on the device and is saved next time.
4. **When you come back** to the tab, the app checks for commits made from other devices and brings them in.

### The Diary

The app records a dated entry whenever you change the status of a game, or of a game inside a collection. The Diary can show everything, status changes only, or completions only. You can change an entry's date or delete it; neither changes the game's status. Adding a game and checking off DLC are not recorded.

#### Importing past status changes

Status changes made before the Diary can be recovered from the commit history. Do this **once**, after the version with the Diary is deployed, on an up-to-date checkout:

```bash
node scripts/backfill-history.js --dry-run
```

Check the list, run it again without `--dry-run`, then commit and push `data/history.json`. Dates are when each change was committed, in your computer's time zone. Don't run it again later: it would restore imported entries you have deleted.

### Editing from several devices

Each device remembers the version it last loaded. If another device saved in the meantime, the save is rejected and the app merges both sets of changes, then saves again:

- Different games, or different fields of the same game, are combined.
- If both devices changed the **same field** of the same game, the device saving later wins. The other value is still in the git history.
- A game deleted on one device but edited on the other is kept.
- Journal entries added on either device are all kept.

### Upgrading from the old Save button

If a device still has unsaved changes from the previous version (which saved through the dev server or by downloading files), they are merged and committed the first time the new version opens there.

## Project Structure

```
src/
├── Root.jsx             # Sign-in gate
├── App.jsx              # App shell, state, and routing between tabs
├── config.js            # Build-time settings (VITE_* variables)
├── constants.js         # Systems, genres, statuses (shared with the IGDB workflow)
├── main.jsx             # Entry point
├── api/
│   ├── auth.js          # Token storage on this device
│   ├── github.js        # GitHub API client (read files, atomic commits)
│   └── storage.js       # Wires the sync engine to the repository
├── sync/
│   ├── engine.js        # Load, autosave, conflict handling
│   ├── merge.js         # Three-way merge of games, journal and history
│   └── summary.js       # Commit messages
└── components/
    ├── SignIn.jsx
    ├── SaveStatus.jsx
    ├── HomePage.jsx
    ├── GameCard.jsx
    ├── AddGameModal.jsx
    ├── FilterBar.jsx
    ├── GameJournal.jsx
    ├── AllJournal.jsx   # The Diary
    ├── StatsPage.jsx
    ├── RandomPicker.jsx
    └── Icon.jsx
data/
├── games.json
├── journal.json
└── history.json
scripts/
├── add-game.js          # "Add game from IGDB" workflow script
├── backfill-history.js  # One-time import of past status changes
└── igdb.js              # IGDB search, matching and field mapping
.github/workflows/
├── add-game.yml         # Add game from IGDB (run by hand)
└── deploy.yml           # GitHub Pages deploy
```
