import { Link } from 'react-router'
import { fetchAdminAttentionItems, fetchAdminOverviewStats } from '../api'
import { AdminTabPage, Loadable } from '../components/AdminLayout'
import { count, nairaShort } from '../lib/format'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import './Admin.css'

/** "Admin Overview" (iPhone 33, MacBook 22). */
export function Overview() {
  const stats = useApi(() => fetchAdminOverviewStats(), [])
  const attention = useApi(() => fetchAdminAttentionItems(), [])
  const retry = () => {
    stats.retry()
    attention.retry()
  }
  const s = stats.data
  const a = attention.data

  return (
    <AdminTabPage title="Admin Overview" subtitle="System-wide statistics" fab={{ to: paths.notes, label: 'Notes and follow-ups' }}>
      <Loadable loading={!s || !a} error={stats.error ?? attention.error} retry={retry}>
        {s && a && (
          <>
            <div className="ov-head">
              <h2 className="ad-section-title">Needs attention</h2>
              <span className="ov-count">
                {a.total} {a.total === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="ad-card ad-card--grey ov-confirmed">
              <div>
                <p className="ov-confirmed__label">Received this week</p>
                <p className="ov-confirmed__value">{nairaShort(a.receivedThisWeek)}</p>
              </div>
              <Link className="ov-pill" to={paths.transactions}>
                View Transactions
              </Link>
            </div>

            <dl className="ov-stats">
              <div className="ad-card ov-stat">
                <dt>Total Platform Funding</dt>
                <dd className="ov-stat__value">{nairaShort(s.totalReceived)}</dd>
                <dd className="ov-stat__delta">+{nairaShort(s.receivedThisMonth)} this month</dd>
              </div>
              <div className="ad-card ov-stat">
                <dt>Total Active Projects</dt>
                <dd className="ov-stat__value ov-stat__value--lg">{count(s.activeProjects)}</dd>
                <dd className="ov-stat__delta">+{count(s.projectsThisMonth)} this month</dd>
              </div>
              <div className="ad-card ov-stat">
                <dt>Pending School Verifications</dt>
                <dd className="ov-stat__value">{count(s.pendingSchools)}</dd>
              </div>
              <div className="ad-card ov-stat">
                <dt>Pending Project Approvals</dt>
                <dd className="ov-stat__value">{count(s.pendingProjects)}</dd>
              </div>
            </dl>

            <h2 className="ad-section-title">Needs attention</h2>
            <ul className="ov-queue">
              <QueueRow
                title="School verifications"
                text="Schools waiting for review"
                n={a.schoolVerifications}
                to={`${paths.schools}?status=pending`}
                action="Review"
              />
              <QueueRow
                title="Project approvals"
                text="Projects in the moderation queue"
                n={a.projectApprovals}
                to={paths.projects}
                action="Review"
              />
              <QueueRow
                title="Pledge follow-ups"
                text="School has emailed the giver; not received yet"
                n={a.pledgeFollowUps}
                to={`${paths.transactions}?status=pledged`}
                action="Open"
              />
            </ul>
          </>
        )}
      </Loadable>
    </AdminTabPage>
  )
}

function QueueRow({ title, text, n, to, action }: { title: string; text: string; n: number; to: string; action: string }) {
  return (
    <li className="ad-card ov-row">
      <div className="ov-row__text">
        <p className="ov-row__title">{title}</p>
        <p className="ov-row__sub">{text}</p>
      </div>
      <span className={`ov-row__n${n === 0 ? ' ov-row__n--zero' : ''}`} aria-label={`${n} waiting`}>
        {n}
      </span>
      <Link className="ad-btn ad-btn--outline ov-row__btn" to={to}>
        {action}
      </Link>
    </li>
  )
}
