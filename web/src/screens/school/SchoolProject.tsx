import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { fetchMyProjectById, fetchProjectCategories, type MyProjectUpdate } from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { clampPercent, daysLeftLabel, naira, shortDate } from '../../lib/format'
import { projectUrl } from '../../lib/project'
import { canPostUpdate, isEditable, projectBadge } from '../../lib/schoolStatus'
import { SchoolSubPage } from '../../components/SchoolLayout'
import plusDark from '../../assets/school/plus-dark.svg'
import users from '../../assets/school/users.svg'
import list from '../../assets/school/list.svg'
import pencil from '../../assets/school/pencil.svg'
import shareUpload from '../../assets/school/share-upload.svg'
import linkIcon from '../../assets/school/link.svg'
import imagePlaceholder from '../../assets/school/image-placeholder.svg'
import './School.css'

/** "View project" (iPhone 65 for a draft, 68 once live). */
export function SchoolProject() {
  const { projectId = '' } = useParams()
  const location = useLocation()
  const submitted = (location.state as { submitted?: boolean } | null)?.submitted
  const project = useApi(() => fetchMyProjectById(projectId), [projectId])
  const categories = useApi(() => fetchProjectCategories(), [])

  if (!project.data) {
    return (
      <SchoolSubPage title="View project" subtitle="View project information" backTo={paths.schoolDashboard} showBack={false}>
        {project.error ? (
          <p role="alert" className="sc-state">
            We couldn’t load this project: {project.error.message}.{' '}
            <button type="button" onClick={project.retry}>
              Try again
            </button>
          </p>
        ) : (
          <p role="status" className="sc-state">
            Loading project…
          </p>
        )}
      </SchoolSubPage>
    )
  }

  const p = project.data
  const badge = projectBadge(p)
  const category = categories.data?.find((c) => c.id === p.categoryId)?.name
  const cover = p.media.find((m) => m.type === 'image')
  const percent = p.targetAmount > 0 ? clampPercent((p.totalReceived / p.targetAmount) * 100) : 0
  const live = p.status === 'active' || p.status === 'completed'

  return (
    <SchoolSubPage title="View project" subtitle="View project information" backTo={paths.schoolDashboard} showBack={false}>
      {submitted && p.status === 'pending_review' && (
        <p className="sc-success" role="status">
          Submitted. The admin will review your project before it goes live.
        </p>
      )}
      {p.status === 'changes_requested' && p.reviewerNote && (
        <p className="sc-notice" role="note">
          <strong>The admin asked for changes:</strong> {p.reviewerNote}
        </p>
      )}
      {p.status === 'declined' && p.reviewerNote && (
        <p className="sc-alert" role="note">
          <strong>The admin declined this project:</strong> {p.reviewerNote}
        </p>
      )}

      <div className="spv-hero">
        {cover ? (
          <img className="spv-hero__img" src={cover.url} alt="" />
        ) : (
          <div className="spv-hero__empty">
            <img src={imagePlaceholder} width={40} height={40} alt="" />
            <span>No photos yet</span>
          </div>
        )}
      </div>

      <div className="spv-badges">
        <span className={`sc-badge sc-badge--${badge.tone}`}>{badge.label}</span>
        {category && <span className="sc-badge sc-badge--category">{category}</span>}
      </div>
      <h2 className="spv-title">{p.title}</h2>

      <div className="spv-progress">
        <div className="spv-progress__top">
          <span className="spv-progress__raised">{naira(p.totalReceived)}</span>
          <span className="spv-progress__target">of {naira(p.targetAmount)}</span>
        </div>
        <div
          className="spv-progress__bar"
          role="progressbar"
          aria-label="Received toward the target"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <div className="spv-progress__foot">
          <span>
            {p.donorCount} {p.donorCount === 1 ? 'donor' : 'donors'}
            {p.totalPledged > 0 && ` · ${naira(p.totalPledged)} pledged`}
          </span>
          {p.daysLeft !== null && <span>{daysLeftLabel(p.daysLeft)}</span>}
        </div>
      </div>

      <div className="spv-actions">
        <Action to={canPostUpdate(p.status) ? paths.schoolNewUpdate(p.id) : null} icon={plusDark} label="Add update" />
        <Action to={p.status !== 'draft' ? paths.schoolProjectDonors(p.id) : null} icon={users} label="View donors" />
        <Action to="#updates" icon={list} label="All updates" />
        <Action to={isEditable(p.status) ? paths.schoolEditProject(p.id) : null} icon={pencil} label="Edit" />
      </div>

      <ShareCard slug={p.slug} title={p.title} live={live} />

      <section id="updates" className="spv-updates" aria-labelledby="spv-updates-title" tabIndex={-1}>
        <h2 id="spv-updates-title" className="spv-updates__title">
          Updates
        </h2>
        {p.updates.length === 0 ? (
          <p className="sc-hint">
            {p.status === 'draft' ? 'You can post updates once the project is submitted.' : 'No updates yet.'}
          </p>
        ) : (
          <ul className="spv-updates__list">
            {p.updates.map((u) => (
              <UpdateItem key={u.id} update={u} />
            ))}
          </ul>
        )}
      </section>
    </SchoolSubPage>
  )
}

function Action({ to, icon, label }: { to: string | null; icon: string; label: string }) {
  const body = (
    <>
      <img src={icon} width={24} height={24} alt="" />
      <span>{label}</span>
    </>
  )
  if (!to) {
    return (
      <span className="spv-action is-disabled" aria-disabled="true">
        {body}
      </span>
    )
  }
  if (to.startsWith('#')) {
    return (
      <a
        className="spv-action"
        href={to}
        onClick={(e) => {
          e.preventDefault()
          const el = document.getElementById(to.slice(1))
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          el?.focus({ preventScroll: true })
        }}
      >
        {body}
      </a>
    )
  }
  return (
    <Link className="spv-action" to={to}>
      {body}
    </Link>
  )
}

/** "Share this project": only once the project is public. */
function ShareCard({ slug, title, live }: { slug: string; title: string; live: boolean }) {
  const [copied, setCopied] = useState('')
  const url = projectUrl(paths.project(slug))
  const text = `Support ${title} on Alumni Fund`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied('Link copied.')
    } catch {
      setCopied(`Copy this link: ${url}`)
    }
  }

  return (
    <section className="spv-share" aria-labelledby="spv-share-title">
      <h2 id="spv-share-title" className="spv-share__title">
        Share this project
      </h2>
      {live ? (
        <>
          <div className="spv-share__row">
            <a
              className="spv-share__btn"
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
              target="_blank"
              rel="noreferrer"
            >
              <img src={shareUpload} width={16} height={16} alt="" />
              Facebook
            </a>
            <a
              className="spv-share__btn"
              href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <img src={shareUpload} width={16} height={16} alt="" />
              WhatsApp
            </a>
            <button type="button" className="spv-share__btn" onClick={copy}>
              <img src={linkIcon} width={16} height={16} alt="" />
              Copy link
            </button>
          </div>
          <p className="sc-hint" role="status">
            {copied}
          </p>
        </>
      ) : (
        <p className="sc-hint">You can share the project once the admin approves it and it goes live.</p>
      )}
    </section>
  )
}

function UpdateItem({ update: u }: { update: MyProjectUpdate }) {
  const [open, setOpen] = useState(false)
  const long = u.note.length > 90
  return (
    <li className="spv-update">
      <p className="spv-update__date">{shortDate(u.publishedAt)}</p>
      <p className="spv-update__title">{u.title}</p>
      <p className={`spv-update__note${long && !open ? ' is-clamped' : ''}`}>{u.note}</p>
      {long && (
        <button type="button" className="spv-update__more" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Show less' : 'View details'}
        </button>
      )}
    </li>
  )
}
