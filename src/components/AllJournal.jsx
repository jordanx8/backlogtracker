import { useState } from 'react'
import Icon from './Icon'
import { diaryDays } from '../library'

const STATUS_LABELS = { backlog: 'Not Started', playing: 'Playing', completed: 'Completed', shelved: 'Shelved', wishlist: 'Wishlist' }

// Parse YYYY-MM-DD as a local date (avoids UTC-midnight off-by-one)
function parseLocalDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function formatDate(iso) {
  return parseLocalDate(iso).toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

const VIEWS = {
  all:       { label: 'Everything',  empty: 'Your diary is empty.',   hint: "Change a game's status or write in its journal to get started." },
  status:    { label: 'Status only', empty: 'No status changes yet.', hint: "Change a game's status to get started." },
  completed: { label: 'Completed',   empty: 'No completions yet.',    hint: 'Mark a game as Completed to see it here.' },
}

/** The Diary: status changes and journal entries in one timeline. */
export default function AllJournal({ games, journal, history, onDeleteEntry, onOpenJournal, onChangeEventDate, onDeleteEvent }) {
  const [view, setView] = useState('all')
  const days  = diaryDays(games, journal, history, { view })
  const total = days.reduce((n, day) => n + day.items.length, 0)

  return (
    <div className="all-journal">
      <div className="all-journal-header">
        <h2 className="all-journal-title">Diary</h2>
        {total > 0 && (
          <span className="all-journal-count">{total} {total === 1 ? 'entry' : 'entries'}</span>
        )}
        <div className="diary-filter">
          {Object.entries(VIEWS).map(([key, { label }]) => (
            <button key={key} className="btn-ghost btn-sm" aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>
          ))}
        </div>
      </div>

      {days.length === 0 ? (
        <div className="empty-state">
          <p>{VIEWS[view].empty}</p>
          <p className="empty-state-sub">{VIEWS[view].hint}</p>
        </div>
      ) : (
        <div className="all-journal-feed">
          {days.map(day => (
            <div key={day.date} className="journal-day-group">
              <div className="journal-day-header">
                <span className="journal-day-label">{formatDate(day.date)}</span>
              </div>

              {day.items.map(item => (
                <div key={`${item.kind}-${item.id}`} className="all-journal-entry">
                  <GameHeading item={item} onOpenJournal={onOpenJournal} />
                  {item.kind === 'status' ? (
                    <StatusChange event={item} onChangeDate={onChangeEventDate} onDelete={onDeleteEvent} />
                  ) : (
                    <>
                      <p className="all-journal-entry-text">{item.text}</p>
                      <button
                        className="all-journal-delete"
                        title="Delete entry"
                        onClick={() => onDeleteEntry(item.subGame ? `${item.game.id}:${item.subGame}` : item.game.id, item.id)}
                      ><Icon name="trash" size={14} /></button>
                    </>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function GameHeading({ item, onOpenJournal }) {
  const { game, subGame } = item
  return (
    <div className="all-journal-entry-game">
      {game.cover && (
        <img className="all-journal-thumb" src={game.cover} alt="" loading="lazy" />
      )}
      <div className="all-journal-game-info">
        <button
          className="all-journal-game-link"
          onClick={() => onOpenJournal(subGame ? { game, subGame } : game)}
          title="Open journal"
        >
          {subGame ? `${game.title} › ${subGame}` : game.title}
        </button>
        <span className="all-journal-game-system">{game.system}</span>
      </div>
    </div>
  )
}

function StatusChange({ event, onChangeDate, onDelete }) {
  const [draft, setDraft] = useState(null)   // the date being edited, or null

  const save = (e) => {
    e.preventDefault()
    if (draft) onChangeDate(event.id, draft)
    setDraft(null)
  }

  return (
    <div className="diary-status-row">
      <span className={`status-badge status-badge--${event.to}`}>{STATUS_LABELS[event.to] ?? event.to}</span>
      <span>from {STATUS_LABELS[event.from] ?? event.from}</span>
      <div className="diary-status-actions">
        {draft === null ? (
          <>
            <button className="icon-btn" title="Change date" onClick={() => setDraft(event.date)}><Icon name="edit" size={14} /></button>
            <button className="icon-btn" title="Delete status entry" onClick={() => onDelete(event.id)}><Icon name="trash" size={14} /></button>
          </>
        ) : (
          <form className="diary-status-actions" onSubmit={save}>
            <input type="date" aria-label="Date" value={draft} onChange={e => setDraft(e.target.value)} required />
            <button type="submit" className="btn-primary btn-sm">Save</button>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setDraft(null)}>Cancel</button>
          </form>
        )}
      </div>
    </div>
  )
}
