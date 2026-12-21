import { useState } from 'react'
import { Link } from 'react-router'
import { fetchMyDonors } from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { useDebounced } from '../../lib/useDebounced'
import { naira } from '../../lib/format'
import { dayMonth } from '../../lib/schoolStatus'
import { SchoolTabPage } from '../../components/SchoolLayout'
import search from '../../assets/school/search.svg'
import mail from '../../assets/school/mail-dark.svg'
import shield from '../../assets/school/shield-dark-blue.svg'
import './School.css'

/** "Last gift Today", "Last gift 14 Nov", "Last gift 3 Mar 2025" */
function lastGift(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString() ? 'Today' : dayMonth(iso)
}

/**
 * "Donors" (iPhone 75). Anonymous gifts are left out by the server. The
 * mail button opens the giver's latest pledge in the Inbox, which needs the
 * `lastContributionId` the reference doesn't list (logged in the changes doc).
 */
export function Donors() {
  const [query, setQuery] = useState('')
  const q = useDebounced(query.trim(), 300)
  const donors = useApi(() => fetchMyDonors(q), [q])

  return (
    <SchoolTabPage title="Donors" subtitle="View previous and current donors" tab="donors">
      <div className="only-desktop sc-desk-heading">
        <h2 className="sc-desk-heading__title">Donors</h2>
        <p className="sc-desk-heading__sub">View previous and current donors</p>
      </div>

      <div className="dr-search">
        <img src={search} width={20} height={20} alt="" />
        <label className="visually-hidden" htmlFor="dr-search">
          Search donors
        </label>
        <input
          id="dr-search"
          type="search"
          placeholder="Search name or class year"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {donors.error ? (
        <p role="alert" className="sc-state">
          We couldn’t load your donors: {donors.error.message}.{' '}
          <button type="button" onClick={donors.retry}>
            Try again
          </button>
        </p>
      ) : !donors.data ? (
        <p role="status" className="sc-state">
          Loading donors…
        </p>
      ) : donors.data.length === 0 ? (
        <p className="sc-state">{q ? `No donors match “${q}”.` : 'No donors yet.'}</p>
      ) : (
        <ul className="dr-list" aria-busy={donors.loading}>
          {donors.data.map((d) => (
            <li key={d.donorKey} className="dr-card">
              <div className="dr-card__top">
                <div>
                  <p className="dr-card__name">{d.name}</p>
                  <p className="dr-card__meta">
                    {[d.classSet, `Last gift ${lastGift(d.lastGiftAt)}`].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="sc-badge sc-badge--received">Donor</span>
              </div>
              <div className="dr-card__bottom">
                <span className="dr-card__amount">{naira(d.totalGiven)}</span>
                {d.lastContributionId && (
                  <Link className="dr-card__mail" to={paths.schoolPledge(d.lastContributionId)} aria-label={`Email ${d.name}`}>
                    <img src={mail} width={24} height={24} alt="" />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="dr-note">
        <img src={shield} width={20} height={20} alt="" />
        Email any donor through Alumni Fund. Messages go to the address they gave with their pledge.
      </p>
    </SchoolTabPage>
  )
}
