import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  adminMarkContributionAsCancelled,
  adminMarkContributionAsReceived,
  fetchTransactionById,
  fetchTransactions,
  resendReceiptToSchool,
  type ContributionStatus,
  type TransactionDetail,
  type TransactionListItem,
  type TransactionPage,
} from '../api'
import { AdminSubPage, Badge, Chips, Loadable } from '../components/AdminLayout'
import { contributionStatus, date, dateTime, naira, todayInput } from '../lib/format'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import './Admin.css'

type Filter = ContributionStatus | 'all'
const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pledged', label: 'Pledged' },
  { value: 'received', label: 'Received' },
  { value: 'cancelled', label: 'Cancelled' },
]
const isFilter = (v: string | null): v is Filter => filters.some((f) => f.value === v)

/**
 * "Transactions" (iPhone 38, MacBook 29) and the detail card (iPhone 76–80,
 * MacBook 30–31), which opens over the list at /transactions/:contributionId.
 */
export function Transactions() {
  const { contributionId } = useParams()
  const [params, setParams] = useSearchParams()
  const raw = params.get('status')
  const filter: Filter = isFilter(raw) ? raw : 'all'
  const status = filter === 'all' ? '' : filter

  // Pages loaded so far, by filter. Cleared after a change so totals refresh.
  const [pages, setPages] = useState<Record<string, TransactionPage>>({})
  const [shown, setShown] = useState<Record<string, number>>({})
  const [error, setError] = useState<{ message: string } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const count = shown[filter] ?? 1

  useEffect(() => {
    let current = true
    for (let page = 1; page <= count; page++) {
      const key = `${filter}:${page}`
      if (pages[key]) continue
      fetchTransactions({ status, page }).then((r) => {
        if (!current) return
        if (r.error) setError(r.error)
        else setPages((p) => ({ ...p, [key]: r.data }))
      })
    }
    return () => {
      current = false
    }
    // `pages` is read to skip pages already loaded; refetching on its change would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, count, attempt])

  const loaded = Array.from({ length: count }, (_, i) => pages[`${filter}:${i + 1}`])
  const first = loaded[0]
  const items: TransactionListItem[] = loaded.flatMap((p) => p?.items ?? [])
  const total = first?.total ?? 0
  const loadingMore = loaded.some((p) => !p)

  const refresh = () => {
    setError(null)
    setPages({})
    setAttempt((n) => n + 1)
  }
  const setFilter = (f: Filter) => setParams(f === 'all' ? {} : { status: f }, { replace: true })
  const search = params.toString() ? `?${params}` : ''

  return (
    <AdminSubPage title="Transactions" subtitle="Pledges and receipts" backTo={paths.overview}>
      <Loadable loading={!first} error={error} retry={refresh}>
        {first && (
          <>
            <div className="ad-card tx-total">
              <div>
                <p className="tx-total__label">Total received</p>
                <p className="tx-total__value">{naira(first.totalReceived)}</p>
              </div>
              <div>
                <p className="tx-total__label">Still pledged</p>
                <p className="tx-total__value tx-total__value--sm">{naira(first.totalPledged)}</p>
              </div>
            </div>

            <Chips label="Filter transactions" value={filter} options={filters} onChange={setFilter} />

            {items.length === 0 ? (
              <p className="ad-empty">No transactions here.</p>
            ) : (
              <ul className="tx-grid">
                {items.map((t) => (
                  <li key={t.id}>
                    <Link className="ad-card tx-card" to={`${paths.transaction(t.id)}${search}`} state={{ fromList: true }}>
                      <span className="tx-card__top">
                        <span className="tx-card__ref">{t.reference}</span>
                        <span className="tx-card__amount">{naira(t.amount)}</span>
                      </span>
                      <span className="tx-card__meta">
                        {t.projectTitle} · {t.schoolName} · {date(t.date)}
                      </span>
                      <span className="tx-card__flags">
                        <span className="tx-flag">
                          Receipt sent <Badge tone={t.receiptSentAt ? 'green' : 'red'}>{t.receiptSentAt ? 'Sent' : 'Not sent'}</Badge>
                        </span>
                        <span className="tx-flag">
                          Received by school{' '}
                          <Badge tone={contributionStatus[t.status].tone}>{contributionStatus[t.status].label}</Badge>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {items.length < total && (
              <button
                type="button"
                className="ad-btn ad-btn--outline tx-more"
                disabled={loadingMore}
                onClick={() => setShown((s) => ({ ...s, [filter]: count + 1 }))}
              >
                {loadingMore ? 'Loading…' : `Load more (${total - items.length} more)`}
              </button>
            )}
            <p className="ad-hint">
              Showing {items.length} of {total}.
            </p>
          </>
        )}
      </Loadable>

      {contributionId && <TransactionDialog id={contributionId} search={search} onChanged={refresh} />}
    </AdminSubPage>
  )
}

function TransactionDialog({ id, search, onChanged }: { id: string; search: string; onChanged: () => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  const res = useApi(() => fetchTransactionById(id), [id])
  const closeRef = useRef<HTMLButtonElement>(null)

  const close = () => {
    if ((location.state as { fromList?: boolean } | null)?.fromList) navigate(-1)
    else navigate(`${paths.transactions}${search}`, { replace: true })
  }

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
    // `close` only reads the location, which is fixed while the dialog is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const changed = () => {
    res.retry()
    onChanged()
  }

  return (
    <div className="tx-backdrop" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="tx-dialog" role="dialog" aria-modal="true" aria-labelledby="tx-dialog-title">
        <div className="tx-dialog__head">
          <h2 id="tx-dialog-title" className="tx-dialog__title">
            {res.data?.reference ?? 'Transaction'}
          </h2>
          <button ref={closeRef} type="button" className="tx-dialog__close" aria-label="Close" onClick={close}>
            ✕
          </button>
        </div>
        <Loadable loading={res.loading && !res.data} error={res.error} retry={res.retry}>
          {res.data && <Detail id={id} t={res.data} onChanged={changed} />}
        </Loadable>
      </div>
    </div>
  )
}

function Detail({ id, t, onChanged }: { id: string; t: TransactionDetail; onChanged: () => void }) {
  const [mode, setMode] = useState<'idle' | 'receive' | 'cancel'>('idle')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [receivedAt, setReceivedAt] = useState(todayInput())
  const [text, setText] = useState('')
  const pledged = t.status === 'pledged'

  const run = async (fn: () => Promise<{ error: { message: string } | null }>, done: string) => {
    setBusy(true)
    setError('')
    setMessage('')
    const r = await fn()
    setBusy(false)
    if (r.error) {
      setError(r.error.message)
      return
    }
    setMode('idle')
    setText('')
    setMessage(done)
    onChanged()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) {
      setError(mode === 'cancel' ? 'Give the reason: it is kept with the pledge.' : 'Add a note: it is kept with the pledge.')
      return
    }
    if (mode === 'receive') {
      void run(() => adminMarkContributionAsReceived(id, { receivedAt, note: text.trim() }), 'Marked as received. The audit log records that you did it.')
    } else {
      void run(() => adminMarkContributionAsCancelled(id, text.trim()), 'Pledge cancelled.')
    }
  }

  return (
    <div className="tx-detail">
      <p className="tx-detail__ref">
        {t.reference} · {naira(t.amount)}
      </p>
      <p className="tx-detail__meta">
        {t.projectTitle}
        {t.schoolName ? ` · ${t.schoolName}` : ''}
        {t.date ? ` · ${date(t.date)}` : ''}
      </p>
      <p className="tx-flag">
        Receipt sent{' '}
        <Badge tone={t.receiptSentAt ? 'green' : 'red'}>{t.receiptSentAt ? dateTime(t.receiptSentAt) : 'Not sent'}</Badge>
      </p>
      <p className="tx-flag">
        Received by school{' '}
        <Badge tone={contributionStatus[t.status].tone}>
          {t.status === 'received' && t.receivedAt ? `Received ${date(t.receivedAt)}` : contributionStatus[t.status].label}
        </Badge>
      </p>
      <div>
        <p className="tx-detail__label">Status</p>
        <p className="tx-detail__text">
          {t.status === 'received' ? 'Completed' : t.status === 'cancelled' ? 'Cancelled' : 'Waiting for the school'}
        </p>
      </div>
      <div>
        <p className="tx-detail__label">Reasons</p>
        <p className="tx-detail__text">{t.reasons || 'None.'}</p>
      </div>

      {message && (
        <p role="status" className="ad-success">
          {message}
        </p>
      )}

      {mode === 'idle' ? (
        <div className="tx-actions">
          {(pledged || !t.receiptSentAt) && (
            <button
              type="button"
              className="ad-btn ad-btn--outline"
              disabled={busy}
              onClick={() => run(() => resendReceiptToSchool(id), 'Receipt sent to the school again.')}
            >
              Resend receipt to school
            </button>
          )}
          {pledged && (
            <>
              <button type="button" className="ad-btn ad-btn--primary" onClick={() => setMode('receive')}>
                Mark as received
              </button>
              <button type="button" className="ad-btn ad-btn--danger" onClick={() => setMode('cancel')}>
                Cancel pledge
              </button>
            </>
          )}
        </div>
      ) : (
        <form className="tx-form" onSubmit={submit} noValidate>
          <p className="tx-detail__label">{mode === 'receive' ? 'Mark as received for the school' : 'Cancel this pledge'}</p>
          {mode === 'receive' && (
            <div className="ad-field">
              <label className="ad-label" htmlFor="tx-date">
                Date received
              </label>
              <input
                id="tx-date"
                className="ad-input"
                type="date"
                max={todayInput()}
                value={receivedAt}
                onChange={(e) => setReceivedAt(e.target.value)}
              />
            </div>
          )}
          <div className="ad-field">
            <label className="ad-label" htmlFor="tx-text">
              {mode === 'receive' ? 'Note' : 'Reason'}
            </label>
            <textarea
              id="tx-text"
              className="ad-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={mode === 'receive' ? 'For example: the bursar confirmed by phone' : 'Why it will not be paid'}
            />
          </div>
          <div className="tx-actions">
            <button type="submit" className={`ad-btn ${mode === 'cancel' ? 'ad-btn--danger' : 'ad-btn--primary'}`} disabled={busy}>
              {mode === 'receive' ? 'Mark as received' : 'Cancel pledge'}
            </button>
            <button
              type="button"
              className="ad-link"
              onClick={() => {
                setMode('idle')
                setError('')
              }}
            >
              Back
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="ad-error">
          {error}
        </p>
      )}
    </div>
  )
}
