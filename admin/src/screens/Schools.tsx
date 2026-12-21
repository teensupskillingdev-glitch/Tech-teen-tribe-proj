import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  fetchSchoolChangeRequests,
  fetchSchoolsForVerification,
  resolveSchoolChangeRequest,
  type SchoolChangeRequest,
  type SchoolStatus,
} from '../api'
import { AdminTabPage, Badge, Chips, Loadable } from '../components/AdminLayout'
import { date, detailFieldLabel, phone, schoolStatus } from '../lib/format'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import './Admin.css'

type Filter = SchoolStatus | 'all'

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'changes_requested', label: 'Changes requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'declined', label: 'Rejected' },
]

const isFilter = (v: string | null): v is Filter => filters.some((f) => f.value === v)

/** "School Verification" (iPhone 34, MacBook 23), plus detail changes waiting. */
export function Schools() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('status')
  const filter: Filter = isFilter(raw) ? raw : 'all'
  const list = useApi(() => fetchSchoolsForVerification(filter === 'all' ? '' : filter), [filter])

  const setFilter = (f: Filter) => setParams(f === 'all' ? {} : { status: f }, { replace: true })

  return (
    <AdminTabPage title="School Verification" subtitle="Registering schools">
      <DetailChanges />

      <Chips label="Filter schools" value={filter} options={filters} onChange={setFilter} />

      <Loadable loading={list.loading && !list.data} error={list.error} retry={list.retry}>
        {list.data && list.data.length === 0 ? (
          <p className="ad-empty">No schools here.</p>
        ) : (
          <ul className="sv-list">
            {list.data?.map((s) => (
              <li key={s.id}>
                <Link className="ad-card sv-row" to={paths.school(s.id)}>
                  <span className="sv-row__text">
                    <span className="sv-row__name">{s.name}</span>
                    <span className="sv-row__meta">
                      Registered {date(s.registeredAt)} · {s.city}
                    </span>
                  </span>
                  <Badge tone={schoolStatus[s.status].tone}>{schoolStatus[s.status].label}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Loadable>
    </AdminTabPage>
  )
}

/**
 * Detail changes schools asked for on their Profile (name, address, contact).
 * Approving changes the details only: the school stays approved and its
 * projects and pledges carry on. Hidden when there are none.
 */
function DetailChanges() {
  const requests = useApi(() => fetchSchoolChangeRequests(), [])

  if (!requests.data || requests.data.length === 0) return null

  return (
    <section className="ad-card nc" aria-labelledby="nc-title">
      <h2 id="nc-title" className="nc__title">
        Detail changes waiting ({requests.data.length})
      </h2>
      <p className="nc__hint">Schools keep their current details until you approve. Their projects and pledges are not affected.</p>
      <ul className="nc__list">
        {requests.data.map((r) => (
          <ChangeRequest key={r.id} request={r} onDone={requests.retry} />
        ))}
      </ul>
    </section>
  )
}

const shown = (field: SchoolChangeRequest['changes'][number]['field'], value: string) => (field === 'phone' ? phone(value) : value)

function ChangeRequest({ request: r, onDone }: { request: SchoolChangeRequest; onDone: () => void }) {
  const [rejecting, setRejecting] = useState(false)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const noteId = `nc-note-${r.id}`

  const resolve = async (decision: 'approve' | 'reject') => {
    if (decision === 'reject' && !note.trim()) {
      setError('Write why the change is rejected. The school will see it.')
      document.getElementById(noteId)?.focus()
      return
    }
    setBusy(true)
    setError('')
    const res = await resolveSchoolChangeRequest(r.id, decision, note.trim())
    setBusy(false)
    if (res.error) setError(res.error.message)
    else onDone()
  }

  return (
    <li className="nc__item">
      <p className="nc__school">
        <Link to={paths.school(r.schoolId)}>{r.schoolName}</Link>
      </p>
      <ul className="nc__changes">
        {r.changes.map((c) => (
          <li key={c.field}>
            <span className="nc__field">{detailFieldLabel[c.field]}:</span> <span className="nc__old">{shown(c.field, c.from)}</span> →{' '}
            <strong>{shown(c.field, c.to)}</strong>
          </li>
        ))}
      </ul>
      <p className="nc__meta">
        Asked {date(r.createdAt)}
        {r.reason ? ` · “${r.reason}”` : ''}
      </p>
      {rejecting && (
        <div className="ad-field">
          <label className="ad-label" htmlFor={noteId}>
            Why is it rejected?
          </label>
          <textarea id={noteId} className="ad-textarea" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      )}
      <div className="nc__actions">
        {rejecting ? (
          <>
            <button type="button" className="ad-btn ad-btn--danger" disabled={busy} onClick={() => resolve('reject')}>
              Reject changes
            </button>
            <button type="button" className="ad-btn ad-btn--outline" disabled={busy} onClick={() => setRejecting(false)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button type="button" className="ad-btn ad-btn--primary" disabled={busy} onClick={() => resolve('approve')}>
              Approve changes
            </button>
            <button type="button" className="ad-btn ad-btn--danger" disabled={busy} onClick={() => setRejecting(true)}>
              Reject
            </button>
          </>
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
