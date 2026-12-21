import { Link } from 'react-router'
import { fetchProjectsForModeration } from '../api'
import { AdminTabPage, Badge, Loadable } from '../components/AdminLayout'
import { date, naira, projectStatus } from '../lib/format'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import './Admin.css'

/** "Project Moderation" (iPhone 36, MacBook 27): newly submitted projects. */
export function Projects() {
  const list = useApi(() => fetchProjectsForModeration('pending_review'), [])

  return (
    <AdminTabPage title="Project Moderation" subtitle="Newly submitted projects">
      <Loadable loading={list.loading && !list.data} error={list.error} retry={list.retry}>
        {list.data && list.data.length === 0 ? (
          <p className="ad-empty">No projects are waiting for review.</p>
        ) : (
          <ul className="pm-grid">
            {list.data?.map((p) => (
              <li key={p.id} className="ad-card pm-card">
                <div className="pm-card__top">
                  <h2 className="pm-card__title">{p.title}</h2>
                  <Badge tone={projectStatus[p.status].tone}>{projectStatus[p.status].label}</Badge>
                </div>
                <p className="pm-card__meta">
                  {p.schoolName} · Target {naira(p.targetAmount)} · Submitted {date(p.submittedAt)}
                </p>
                <Link className="ad-btn ad-btn--outline pm-card__btn" to={paths.project(p.id)} aria-label={`Inspect ${p.title}`}>
                  Inspect
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Loadable>
    </AdminTabPage>
  )
}
