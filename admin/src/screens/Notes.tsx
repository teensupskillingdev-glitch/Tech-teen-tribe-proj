import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchAdminNotes, markAdminNoteDone, type AdminNote, type NoteFilter } from '../api'
import { AdminSubPage, Badge, Chips, Loadable } from '../components/AdminLayout'
import { date, dayMonth, noteKind, todayInput, type Tone } from '../lib/format'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import plusWhite from '../assets/plus-white.svg'
import './Admin.css'

const isFilter = (v: string | null): v is NoteFilter => v === 'all' || v === 'follow_up_due' || v === 'done'

/** "Notes and follow-ups" (iPhone 44, MacBook 35). */
export function Notes() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('filter')
  const filter: NoteFilter = isFilter(raw) ? raw : 'all'
  const list = useApi(() => fetchAdminNotes(filter), [filter])
  // The "Follow-up due" chip shows how many are due.
  const due = useApi(() => fetchAdminNotes('follow_up_due'), [])
  const dueCount = due.data?.length

  const refresh = () => {
    list.retry()
    due.retry()
  }

  return (
    <AdminSubPage title="Notes and follow-ups" subtitle="A shared record of calls, emails and what to do next" backTo={paths.overview}>
      <Link className="ad-btn ad-btn--primary nt-new" to={paths.newNote}>
        <img src={plusWhite} width={16} height={16} alt="" />
        New note
      </Link>

      <Chips
        label="Filter notes"
        variant="outline"
        value={filter}
        onChange={(f) => setParams(f === 'all' ? {} : { filter: f }, { replace: true })}
        options={[
          { value: 'all', label: 'All' },
          { value: 'follow_up_due', label: dueCount ? `Follow-up due ${dueCount}` : 'Follow-up due' },
          { value: 'done', label: 'Done' },
        ]}
      />

      <h2 className="ad-section-title">{filter === 'done' ? 'Done' : filter === 'follow_up_due' ? 'Follow-ups due' : 'Recent notes'}</h2>

      <Loadable loading={list.loading && !list.data} error={list.error} retry={list.retry}>
        {list.data && list.data.length === 0 ? (
          <p className="ad-empty">{filter === 'follow_up_due' ? 'No follow-ups are due.' : 'No notes yet.'}</p>
        ) : (
          <ul className="nt-list">
            {list.data?.map((n) => (
              <NoteCard key={n.id} note={n} onDone={refresh} />
            ))}
          </ul>
        )}
      </Loadable>
    </AdminSubPage>
  )
}

/** The tag on a note: Done, Overdue · 4 Nov, Due 8 Nov, or its kind. */
function tag(n: AdminNote): { label: string; tone: Tone } {
  if (n.isDone) return { label: 'Done', tone: 'green' }
  if (n.followUpDate) {
    if (n.followUpDate < todayInput()) return { label: `Overdue · ${dayMonth(n.followUpDate)}`, tone: 'red' }
    return { label: `Due ${dayMonth(n.followUpDate)}`, tone: 'amber' }
  }
  return { label: noteKind[n.kind], tone: 'blue' }
}

function NoteCard({ note, onDone }: { note: AdminNote; onDone: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const t = tag(note)
  const followUp = !note.isDone && !!note.followUpDate

  const done = async () => {
    setBusy(true)
    const r = await markAdminNoteDone(note.id)
    setBusy(false)
    if (r.error) setError(r.error.message)
    else onDone()
  }

  return (
    <li className="ad-card nt-card">
      <div className="nt-card__top">
        <h3 className="nt-card__subject">{note.subjectName}</h3>
        <Badge tone={t.tone}>{t.label}</Badge>
      </div>
      <p className="nt-card__body">{note.body}</p>
      <div className="nt-card__foot">
        <p className="nt-card__meta">
          {noteKind[note.kind]} · by {note.authorName} · {date(note.createdAt)}
        </p>
        {followUp && (
          <button type="button" className="ad-link" disabled={busy} onClick={done}>
            Mark done
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="ad-error">
          {error}
        </p>
      )}
    </li>
  )
}
