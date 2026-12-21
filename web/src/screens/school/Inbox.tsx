import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchMyPledgeInbox, type InboxFilter, type InboxItem } from '../../api'
import { paths } from '../../paths'
import { naira } from '../../lib/format'
import { contributionLabel, inboxTime } from '../../lib/schoolStatus'
import { SchoolTabPage } from '../../components/SchoolLayout'
import { useSchoolArea } from '../../lib/schoolArea'
import './School.css'

const filters: { value: InboxFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'to_email', label: 'To email' },
  { value: 'pledged', label: 'Pledged' },
  { value: 'received', label: 'Received' },
]

const isFilter = (v: string | null): v is InboxFilter => filters.some((f) => f.value === v)

/** "Inbox" (iPhone Inbox, MacBook Inbox): pledges, newest first. */
export function Inbox() {
  const { toEmail } = useSchoolArea()
  const [params, setParams] = useSearchParams()
  const raw = params.get('filter')
  const filter: InboxFilter = isFilter(raw) ? raw : 'all'
  const [state, setState] = useState<{ key: string; items: InboxItem[]; total: number } | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    fetchMyPledgeInbox(filter, page).then((res) => {
      if (!current) return
      setLoading(false)
      if (res.error) {
        setError(res.error.message)
        return
      }
      setError('')
      setState((prev) => ({
        key: filter,
        items: page === 1 || prev?.key !== filter ? res.data.items : [...prev.items, ...res.data.items],
        total: res.data.total,
      }))
    })
    return () => {
      current = false
    }
  }, [filter, page, attempt])

  const choose = (f: InboxFilter) => {
    if (f === filter) return
    setLoading(true)
    setPage(1)
    setState(null)
    setParams(f === 'all' ? {} : { filter: f }, { replace: true })
  }

  const items = state?.key === filter ? state.items : []
  const more = state?.key === filter && items.length < state.total

  return (
    <SchoolTabPage title="Inbox" subtitle="Pledges, receipts and emails to givers" tab="inbox">
      <div className="only-desktop sc-desk-heading">
        <h2 className="sc-desk-heading__title">Inbox</h2>
        <p className="sc-desk-heading__sub">Pledges, receipts and emails to givers</p>
      </div>

      <div className="ib-chips" role="group" aria-label="Show">
        {filters.map((f) => (
          <button key={f.value} type="button" className="ib-chip" aria-pressed={filter === f.value} onClick={() => choose(f.value)}>
            {f.label}
            {f.value === 'to_email' && toEmail > 0 && <span className="ib-chip__count"> {toEmail}</span>}
          </button>
        ))}
      </div>

      {!state && loading ? (
        <p role="status" className="sc-state">
          Loading pledges…
        </p>
      ) : !state && error ? (
        <p role="alert" className="sc-state">
          We couldn’t load your inbox: {error}.{' '}
          <button
            type="button"
            onClick={() => {
              setLoading(true)
              setAttempt((n) => n + 1)
            }}
          >
            Try again
          </button>
        </p>
      ) : items.length === 0 ? (
        <p className="sc-state">{filter === 'to_email' ? 'You’ve emailed every new pledge.' : 'No pledges here yet.'}</p>
      ) : (
        <>
          <ul className="ib-list">
            {items.map((item) => (
              <InboxRow key={item.contributionId} item={item} />
            ))}
          </ul>
          {error && (
            <p role="alert" className="sc-alert">
              {error}
            </p>
          )}
          {more && (
            <button
              type="button"
              className="sc-btn sc-btn--outline sc-more"
              disabled={loading}
              onClick={() => {
                setLoading(true)
                if (error) setAttempt((n) => n + 1)
                else setPage((p) => p + 1)
              }}
            >
              {loading ? 'Loading…' : 'Load more'}
            </button>
          )}
        </>
      )}
    </SchoolTabPage>
  )
}

function InboxRow({ item: i }: { item: InboxItem }) {
  const needsEmail = i.status === 'pledged' && i.emailsSent === 0
  const when = i.lastEmailAt ?? i.createdAt
  return (
    <li>
      <Link className={`ib-row${needsEmail ? ' is-new' : ''}`} to={paths.schoolPledge(i.contributionId)}>
        <span className="ib-row__top">
          <span className="ib-row__name">
            {needsEmail && <span className="ib-row__dot" aria-hidden="true" />}
            {i.donorDisplayName}
            {needsEmail && <span className="visually-hidden"> (not emailed yet)</span>}
          </span>
          <span className={`sc-badge sc-badge--${i.status}`}>{contributionLabel[i.status]}</span>
        </span>
        <span className="ib-row__project">{i.projectTitle}</span>
        <span className="ib-row__preview">
          {i.lastEmailPreview
            ? `Emailed: ${i.lastEmailPreview}`
            : i.status === 'pledged'
              ? 'New pledge · Email your bank details'
              : 'No emails sent'}
        </span>
        <span className="ib-row__bottom">
          <span className="ib-row__amount">{naira(i.amount)}</span>
          {when && <span className="ib-row__time">{inboxTime(when)}</span>}
        </span>
      </Link>
    </li>
  )
}
