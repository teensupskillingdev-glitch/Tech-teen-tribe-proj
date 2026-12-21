import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { createAdminNote, searchNoteSubjects, type NoteKind, type NoteSubject } from '../api'
import { AdminSubPage, Chips } from '../components/AdminLayout'
import { noteKind, todayInput } from '../lib/format'
import { useApi } from '../lib/useApi'
import { useDebounced } from '../lib/useDebounced'
import { paths } from '../paths'
import './Admin.css'

const kinds: NoteKind[] = ['call', 'email', 'site_visit', 'satisfaction', 'follow_up']

/** "Add note" (iPhone 39, MacBook 36). Notes are internal only. */
export function NewNote() {
  const navigate = useNavigate()
  const [subject, setSubject] = useState<NoteSubject | null>(null)
  const [kind, setKind] = useState<NoteKind>('call')
  const [body, setBody] = useState('')
  const [followUp, setFollowUp] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!subject) return setError('Choose the school or alumnus the note is about.')
    if (!body.trim()) return setError('Write what was discussed.')
    if (kind === 'follow_up' && !followUp) return setError('A follow-up needs a date.')
    setError('')
    setBusy(true)
    const r = await createAdminNote({
      subjectType: subject.type,
      subjectId: subject.id,
      kind,
      body: body.trim(),
      followUpDate: followUp || null,
    })
    setBusy(false)
    if (r.error) setError(r.error.message)
    else navigate(paths.notes, { replace: true })
  }

  return (
    <AdminSubPage title="Notes and follow-ups" subtitle="Internal notes on off-platform contact" backTo={paths.notes}>
      <form className="nn" onSubmit={submit} noValidate>
        <h2 className="ad-section-title">Add note</h2>

        <SubjectPicker value={subject} onChange={setSubject} />

        <div className="ad-field">
          <p className="ad-label" id="nn-type">
            Type
          </p>
          <Chips
            label="Type"
            value={kind}
            onChange={setKind}
            options={kinds.map((k) => ({ value: k, label: noteKind[k] }))}
          />
        </div>

        <div className="ad-field">
          <label className="ad-label" htmlFor="nn-body">
            Note
          </label>
          <textarea
            id="nn-body"
            className="ad-textarea nn-body"
            placeholder="Record what was discussed…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>

        <div className="ad-field">
          <label className="ad-label" htmlFor="nn-date">
            Follow-up date {kind === 'follow_up' ? '' : '(optional)'}
          </label>
          <input
            id="nn-date"
            className="ad-input"
            type="date"
            min={todayInput()}
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
          />
        </div>

        {error && (
          <p role="alert" className="ad-error">
            {error}
          </p>
        )}

        <button type="submit" className="ad-btn ad-btn--primary ad-btn--block" disabled={busy}>
          {busy ? 'Saving…' : 'Save note'}
        </button>
        <p className="ad-hint">Notes are internal and never shown to schools or alumni.</p>
      </form>
    </AdminSubPage>
  )
}

/** "Related to: Select school or alumnus": type to search, pick from the list. */
function SubjectPicker({ value, onChange }: { value: NoteSubject | null; onChange: (s: NoteSubject | null) => void }) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const debounced = useDebounced(query, 250)
  const results = useApi(() => searchNoteSubjects(debounced), [debounced])
  const options = results.data ?? []
  const listId = `${id}-list`

  const pick = (s: NoteSubject) => {
    onChange(s)
    setQuery('')
    setOpen(false)
  }

  if (value) {
    return (
      <div className="ad-field">
        <p className="ad-label">Related to</p>
        <div className="nn-picked">
          <span>
            {value.name} <span className="nn-picked__type">{value.type === 'school' ? 'School' : 'Alumnus'}</span>
          </span>
          <button type="button" className="ad-link" onClick={() => onChange(null)}>
            Change
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="ad-field nn-picker">
      <label className="ad-label" htmlFor={id}>
        Related to
      </label>
      <input
        id={id}
        className="ad-input"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
        placeholder="Select school or alumnus"
        value={query}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            setActive((a) => Math.min(a + 1, options.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((a) => Math.max(a - 1, 0))
          } else if (e.key === 'Enter' && open && options[active]) {
            e.preventDefault()
            pick(options[active])
          } else if (e.key === 'Escape') {
            setOpen(false)
          }
        }}
      />
      {open && (
        <ul id={listId} className="nn-options" role="listbox" aria-label="Schools and alumni">
          {results.loading && options.length === 0 && <li className="nn-option nn-option--muted">Searching…</li>}
          {!results.loading && options.length === 0 && <li className="nn-option nn-option--muted">No matches</li>}
          {options.map((s, i) => (
            <li
              key={`${s.type}-${s.id}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className="nn-option"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(s)}
            >
              {s.name}
              <span className="nn-picked__type">{s.type === 'school' ? 'School' : 'Alumnus'}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
