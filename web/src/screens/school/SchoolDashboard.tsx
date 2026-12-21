import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { fetchMyProjects, fetchMySchoolDashboard, type MyProjectSummary } from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { naira, nairaCompact } from '../../lib/format'
import { canPostUpdate, isEditable, projectBadge } from '../../lib/schoolStatus'
import { SchoolTabPage } from '../../components/SchoolLayout'
import { useSchoolArea } from '../../lib/schoolArea'
import kebab from '../../assets/school/kebab.svg'
import plusWhite from '../../assets/school/plus-white.svg'
import './School.css'

/**
 * "School Dashboard" (iPhone 28, MacBook 9). The design's third small card
 * repeats "Active"; it shows the pledged total from the dashboard call
 * instead (logged in the changes doc).
 */
export function SchoolDashboard() {
  const { profile } = useSchoolArea()
  const stats = useApi(() => fetchMySchoolDashboard(), [])
  const projects = useApi(() => fetchMyProjects(), [])
  const name = profile?.name ?? ''

  return (
    <SchoolTabPage title="School Dashboard" subtitle={name ? `Welcome back, ${name}` : undefined} tab="projects">
      <div className="only-desktop sc-desk-heading">
        <h2 className="sc-desk-heading__title">School Dashboard</h2>
        {name && <p className="sc-desk-heading__sub">Welcome back, {name}</p>}
      </div>

      {stats.error ? (
        <p role="alert" className="sc-state">
          We couldn’t load your totals: {stats.error.message}.{' '}
          <button type="button" onClick={stats.retry}>
            Try again
          </button>
        </p>
      ) : (
        <dl className="sd-stats" aria-busy={stats.loading}>
          <Stat label="Completed Projects" value={stats.data?.completedProjects} />
          <Stat label="Active Projects" value={stats.data?.activeProjects} />
          <Stat
            label="Total Donations"
            value={stats.data ? nairaCompact(stats.data.totalReceived) : undefined}
            title={stats.data ? `${naira(stats.data.totalReceived)} received` : undefined}
          />
          <Stat label="Donors" value={stats.data?.donorCount} />
          <Stat
            label="Pledged"
            value={stats.data ? nairaCompact(stats.data.totalPledged) : undefined}
            title={stats.data ? `${naira(stats.data.totalPledged)} promised, not yet received` : undefined}
          />
        </dl>
      )}

      <section className="sd-projects" aria-labelledby="sd-projects-title">
        <div className="sd-projects__head">
          <h2 id="sd-projects-title" className="sd-projects__title">
            Your projects
          </h2>
          {projects.data && <span className="sd-projects__count">{projects.data.length} total</span>}
        </div>

        {projects.error ? (
          <p role="alert" className="sc-state">
            We couldn’t load your projects: {projects.error.message}.{' '}
            <button type="button" onClick={projects.retry}>
              Try again
            </button>
          </p>
        ) : !projects.data ? (
          <p role="status" className="sc-state">
            Loading projects…
          </p>
        ) : projects.data.length === 0 ? (
          <div className="sc-state">
            <p>You haven’t created a project yet.</p>
            <Link className="sc-btn" to={paths.schoolNewProject}>
              Create your first project
            </Link>
          </div>
        ) : (
          <ul className="sd-list">
            {projects.data.map((p) => (
              <ProjectRow key={p.id} project={p} />
            ))}
          </ul>
        )}
      </section>

      <Link className="sc-fab" to={paths.schoolNewProject} aria-label="Create new project">
        <img src={plusWhite} width={24} height={24} alt="" />
      </Link>
    </SchoolTabPage>
  )
}

function Stat({ label, value, title }: { label: string; value: number | string | undefined; title?: string }) {
  return (
    <div className="sd-stat" title={title}>
      <dt className="sd-stat__label">{label}</dt>
      <dd className="sd-stat__value">{value ?? '—'}</dd>
    </div>
  )
}

function ProjectRow({ project: p }: { project: MyProjectSummary }) {
  const badge = projectBadge(p)
  return (
    <li className="sd-row">
      <Link className="sd-row__link" to={paths.schoolProject(p.id)}>
        <span className="sd-row__title">{p.title}</span>
        <span className="sd-row__meta">
          Target {naira(p.targetAmount)} · Raised {naira(p.totalReceived)}
        </span>
      </Link>
      <span className={`sc-badge sc-badge--${badge.tone}`}>{badge.label}</span>
      <RowMenu project={p} />
    </li>
  )
}

/** The kebab on each row: the actions the project's status allows. */
function RowMenu({ project: p }: { project: MyProjectSummary }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const items = [
    { label: 'View project', to: paths.schoolProject(p.id) },
    ...(isEditable(p.status) ? [{ label: 'Edit', to: paths.schoolEditProject(p.id) }] : []),
    ...(canPostUpdate(p.status)
      ? [
          { label: 'Add update', to: paths.schoolNewUpdate(p.id) },
          { label: 'View donors', to: paths.schoolProjectDonors(p.id) },
        ]
      : []),
  ]

  return (
    <div className="sd-menu" ref={wrap}>
      <button
        ref={button}
        type="button"
        className="sd-menu__button"
        aria-label={`Actions for ${p.title}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <img src={kebab} width={20} height={20} alt="" />
      </button>
      {open && (
        <ul id={id} className="sd-menu__list">
          {items.map((item) => (
            <li key={item.label}>
              <Link className="sd-menu__item" to={item.to}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
