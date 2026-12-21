import { Link, useParams } from 'react-router'
import { fetchProjectBySlug, type ProjectDetail } from '../api'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { clampPercent, nairaShort } from '../lib/format'
import { projectUrl, schoolOf } from '../lib/project'
import { FlowError, FlowPage } from '../components/FlowPage'
import { CopyLink, ShareCard, ShareChannels } from '../components/Share'
import './Contribution.css'

/** "Help this school reach its goal." (/p/:slug/share) */
export function ShareProject() {
  const { slug = '' } = useParams()
  const project = useApi(() => fetchProjectBySlug(slug), [slug])
  const p = project.data

  return (
    <FlowPage barTitle="Share" heading="Share project" backTo={paths.project(slug)}>
      {project.loading && !p && <p className="cf-state">Loading project…</p>}
      {project.error && <FlowError error={project.error} onRetry={project.retry} />}
      {p && <ShareProjectBody slug={slug} project={p} />}
    </FlowPage>
  )
}

function ShareProjectBody({ slug, project: p }: { slug: string; project: ProjectDetail }) {
  const school = schoolOf(p.school)
  const title = p.headline ?? p.title
  const percent = p.targetAmount > 0 ? Math.round((p.totalRaised / p.targetAmount) * 100) : 0
  const remaining = Math.max(0, p.targetAmount - p.totalRaised)
  const url = projectUrl(paths.project(slug))
  const place = p.location.split(',').pop()?.trim() || p.location

  return (
    <div className="cf-panel cf-share">
      <header className="cf-share__intro">
        <p className="cf-eyebrow cf-eyebrow--small">Thank you · Share your impact</p>
        <h2 className="cf-share__title">Help this school reach its goal.</h2>
        <p className="cf-share__lead">One share can bring in the next donor. Pick where you’d like to spread the word.</p>
      </header>

      <div className="cf-share__card">
        <ShareCard title={title}>
          <p className="share-card__sub">
            {school.name} · {place}
          </p>
          <span className="share-card__bar" aria-hidden="true">
            <span className="share-card__fill" style={{ width: `${clampPercent(percent)}%` }} />
          </span>
          <p className="share-card__meta">
            {percent}% funded{remaining > 0 ? ` · ${nairaShort(remaining)} to go` : ' · Fully funded'}
          </p>
        </ShareCard>
      </div>

      <div className="cf-share__channels">
        <ShareChannels
          projectId={p.id}
          url={url}
          text={`Help ${school.name} reach its goal: “${title}”. ${percent}% funded so far.`}
        />
      </div>

      <div className="cf-share__box">
        <CopyLink url={url} />
      </div>

      <Link className="cf-btn cf-btn--blue cf-share__done" to={paths.project(slug)}>
        Done
      </Link>
    </div>
  )
}
