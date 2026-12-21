import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { fetchMyDonations, type MyDonation } from '../../api'
import { paths } from '../../paths'
import { naira } from '../../lib/format'
import { contributionLabel, dayMonth } from '../../lib/schoolStatus'
import { SchoolTabPage } from '../../components/SchoolLayout'
import './School.css'

/**
 * "Donations" (iPhone 74). The design's "Confirmed" badge becomes the
 * reference's Pledged / Received / Cancelled.
 */
export function Donations() {
  const [pages, setPages] = useState<MyDonation[][]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    fetchMyDonations(page).then((res) => {
      if (!current) return
      setLoading(false)
      if (res.error) {
        setError(res.error.message)
        return
      }
      setError('')
      setTotal(res.data.total)
      setPages((prev) => {
        const next = [...prev]
        next[page - 1] = res.data.items
        return next
      })
    })
    return () => {
      current = false
    }
  }, [page, attempt])

  const items = pages.flat()
  const more = total !== null && items.length < total

  return (
    <SchoolTabPage title="Donations" subtitle="View previous and current donations" tab="donations">
      <div className="only-desktop sc-desk-heading">
        <h2 className="sc-desk-heading__title">Donations</h2>
        <p className="sc-desk-heading__sub">View previous and current donations</p>
      </div>

      {items.length === 0 && loading ? (
        <p role="status" className="sc-state">
          Loading donations…
        </p>
      ) : items.length === 0 && error ? (
        <p role="alert" className="sc-state">
          We couldn’t load your donations: {error}.{' '}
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
        <p className="sc-state">No donations yet. They appear here when alumni pledge to your projects.</p>
      ) : (
        <>
          <ul className="dn-list">
            {items.map((d) => (
              <li key={d.contributionId}>
                <Link className="dn-card" to={paths.schoolPledge(d.contributionId)}>
                  <span className="dn-card__top">
                    <span className="dn-card__name">{[d.displayName, d.classSet].filter(Boolean).join(' · ')}</span>
                    <span className={`sc-badge sc-badge--${d.status}`}>{contributionLabel[d.status]}</span>
                  </span>
                  <span className="dn-card__bottom">
                    <span className="dn-card__amount">{naira(d.amount)}</span>
                    <span className="dn-card__date">{dayMonth(d.date)}</span>
                  </span>
                </Link>
              </li>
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
