import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  fetchProjectBudgetItems,
  fetchProjectBySlug,
  fetchProjectSupporters,
  fetchProjectUpdates,
  type ApiError,
  type ProjectDetail,
  type ProjectMedia,
  type ProjectUpdate,
  type Supporter,
} from '../api'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { mediaOf, schoolOf } from '../lib/project'
import { Markdown } from '../lib/markdown'
import {
  clampPercent,
  daysUntil,
  duration,
  fileSize,
  longDate,
  naira,
  nairaShort,
  shortDate,
  timeAgo,
} from '../lib/format'
import { LogoPattern } from '../components/LogoPattern'
import brandFrame from '../assets/figma/brand-frame.svg'
import chevronLeftWhite from '../assets/figma/chevron-left-white.svg'
import chevronLeftBlue from '../assets/figma/chevron-left-blue.svg'
import share23 from '../assets/figma/share-23.svg'
import share39 from '../assets/figma/share-39.svg'
import badgeCheck from '../assets/figma/badge-check-19.svg'
import playIcon from '../assets/figma/play.svg'
import pauseIcon from '../assets/pause.svg'
import clockIcon from '../assets/figma/clock-3.svg'
import arrowRight from '../assets/figma/arrow-right.svg'
import shieldCheck from '../assets/figma/shield-check.svg'
import fileText from '../assets/figma/file-text.svg'
import timelineMarker from '../assets/figma/timeline-marker.svg'
import privacyShield from '../assets/figma/privacy-shield.svg'
import './ProjectDetails.css'

/**
 * One page for every project: /p/:slug. Everything shown comes from the
 * project's API data, so the same layout serves any project.
 */
export function ProjectDetails() {
  const { slug = '' } = useParams()
  // A new slug starts a fresh page (tabs, gallery and data all reset).
  return <ProjectPage key={slug} slug={slug} />
}

function ProjectPage({ slug }: { slug: string }) {
  const navigate = useNavigate()
  const project = useApi(() => fetchProjectBySlug(slug), [slug])
  const p = project.data

  useEffect(() => {
    if (!p) return
    const previous = document.title
    document.title = `${p.headline ?? p.title} · Alumnifund`
    return () => {
      document.title = previous
    }
  }, [p])

  // Back returns to wherever the visitor came from; a shared link opened
  // fresh has nowhere to go back to, so it goes home.
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(paths.home)
  }

  return (
    <div className="pd">
      <header className="pd-header">
        <div className="pd-bar only-mobile">
          <button type="button" className="pd-bar__back" onClick={goBack}>
            <img src={chevronLeftWhite} width={22} height={22} alt="" />
            Back
          </button>
          <p className="pd-bar__title">Project</p>
          {p && (
            <Link className="pd-bar__share" to={paths.share(slug)} aria-label="Share project">
              <img src={share23} width={23} height={23} alt="" />
            </Link>
          )}
        </div>

        <div className="pd-nav only-desktop">
          <div className="pd-nav__brand">
            <Link className="pd-nav__logo" to={paths.home}>
              <img src={brandFrame} width={40} height={40} alt="" />
              AlumniFund
            </Link>
            <p className="pd-nav__sub">Connecting alumni to schools</p>
          </div>
          {p && (
            <Link className="pd-nav__share" to={paths.share(slug)} aria-label="Share project">
              <img src={share39} width={28} height={28} alt="" />
            </Link>
          )}
        </div>
      </header>

      <LogoPattern className="pd-pattern" />

      <main className="pd-main">
        <div className="pd-heading only-desktop">
          <button type="button" className="pd-heading__back" onClick={goBack}>
            <img src={chevronLeftBlue} width={16} height={16} alt="" />
            Back
          </button>
          <p className="pd-heading__title">Project</p>
        </div>

        {project.loading && !p && <p className="pd-state">Loading project…</p>}
        {project.error && <LoadError error={project.error} onRetry={project.retry} />}
        {p && <ProjectBody project={p} slug={slug} />}
      </main>

      {p && <FundingDock project={p} slug={slug} />}
    </div>
  )
}

function LoadError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  if (error.status === 404) {
    return (
      <div className="pd-state">
        <h1 className="pd-state__title">We can’t find this project</h1>
        <p>The link may be mistyped, or the school may have closed the project.</p>
        <Link to={paths.home}>Browse projects</Link>
      </div>
    )
  }
  return (
    <p className="pd-state pd-state--error" role="alert">
      {error.message}.{' '}
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </p>
  )
}

const isAnonymous = (s: Supporter) => s.displayName.trim().toLowerCase().startsWith('anonymous')

const initials = (name: string, letters: number) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, letters)
    .map((w) => w[0]?.toUpperCase())
    .join('')

/** Figures every part of the page shares. */
function funding(p: ProjectDetail) {
  const remaining = Math.max(0, p.targetAmount - p.totalRaised)
  const percent = p.targetAmount > 0 ? Math.round((p.totalRaised / p.targetAmount) * 100) : 0
  const daysLeft = daysUntil(p.endDate)
  const open = remaining > 0 && daysLeft > 0
  // Other givers' open pledges count here, so this can be less than `remaining`.
  const canPledge = p.amountRemaining ?? remaining
  return { remaining, canPledge, percent, daysLeft, open }
}

type Tab = 'overview' | 'updates' | 'supporters'

function ProjectBody({ project: p, slug }: { project: ProjectDetail; slug: string }) {
  const [tab, setTab] = useState<Tab>('overview')
  const budget = useApi(() => fetchProjectBudgetItems(p.id), [p.id])
  const updates = useApi(() => fetchProjectUpdates(p.id), [p.id])
  const supporters = useApi(() => fetchProjectSupporters(p.id), [p.id])

  const school = schoolOf(p.school)
  const media = mediaOf(p.media)
  const sortedUpdates = [...(updates.data ?? [])].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

  const openTab = (next: Tab) => {
    setTab(next)
    document.getElementById('project-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="pd-columns">
      <div className="pd-column pd-column--left">
        <section className="pd-intro">
          {(p.categoryName || p.priority) && (
            <div className="pd-labels">
              {p.categoryName && <span className="pd-label">{p.categoryName}</span>}
              {p.priority && (
                <span className="pd-label pd-label--tint">
                  {p.priority === 'urgent' ? 'Urgent' : 'High impact'}
                </span>
              )}
            </div>
          )}
          <h1 className="pd-intro__title">{p.headline ?? p.title}</h1>
          <p className="pd-intro__school">
            {school.isVerified && <img src={badgeCheck} width={19} height={19} alt="Verified school" />}
            {school.name}
          </p>
          <p className="pd-intro__meta">
            {[
              p.location,
              school.pupilCount ? `${school.pupilCount.toLocaleString('en')} pupils` : null,
              school.kind,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </section>

        <Gallery media={media} schoolName={school.name} caption={[p.location, p.tagline].filter(Boolean).join(' · ')} />

        <FundingCard project={p} slug={slug} verified={!!school.isVerified} />

        <section className="pd-tabs" id="project-tabs">
          <div className="pd-tabs__list" role="tablist" aria-label="Project sections">
            <TabButton id="overview" current={tab} onSelect={setTab}>
              Overview
            </TabButton>
            <TabButton id="updates" current={tab} onSelect={setTab}>
              Updates{updates.data ? ` (${updates.data.length})` : ''}
            </TabButton>
            <TabButton id="supporters" current={tab} onSelect={setTab}>
              Supporters ({p.donorCount.toLocaleString('en')})
            </TabButton>
          </div>

          <div className="pd-tabs__panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'overview' && <Overview project={p} />}
            {tab === 'updates' && (
              <Loaded result={updates} empty="No updates yet. The school will post progress here.">
                {sortedUpdates.map((u) => (
                  <UpdateCard key={u.id} update={u} />
                ))}
              </Loaded>
            )}
            {tab === 'supporters' && (
              <SupportersPanel donorCount={p.donorCount} supporters={supporters} />
            )}
          </div>
        </section>
      </div>

      <div className="pd-column pd-column--right">
        <section className="pd-section" aria-labelledby="budget-title">
          <h2 id="budget-title" className="pd-section__title">Where every naira goes</h2>
          <p className="pd-section__sub">
            School-approved budget
            {p.budgetReviewedAt && ` · Reviewed ${longDate(p.budgetReviewedAt)}`}
          </p>
          {budget.loading && <p className="pd-state">Loading budget…</p>}
          {budget.error && <InlineError error={budget.error} onRetry={budget.retry} />}
          {budget.data && budget.data.length === 0 && (
            <p className="pd-state">The school hasn’t shared a budget yet.</p>
          )}
          {budget.data && budget.data.length > 0 && (
            <div className="pd-budget">
              {budget.data.map((b, i) => (
                <div key={`${b.item}-${i}`} className="pd-budget__row">
                  <span>
                    {b.item}
                    {b.quantity > 1 && <span className="pd-budget__qty"> × {b.quantity.toLocaleString('en')}</span>}
                  </span>
                  <span className="pd-budget__cost">{naira(b.quantity * b.cost)}</span>
                </div>
              ))}
              <div className="pd-budget__row pd-budget__total">
                <span>Total project target</span>
                <span>{naira(p.targetAmount)}</span>
              </div>
            </div>
          )}
          {p.budgetDocument && (
            <MaybeLink className="pd-doc" href={p.budgetDocument.url}>
              <img src={fileText} width={17} height={17} alt="" />
              View itemised budget · PDF
              {p.budgetDocument.sizeBytes ? `, ${fileSize(p.budgetDocument.sizeBytes)}` : ''}
            </MaybeLink>
          )}
        </section>

        <section className="pd-section pd-section--timeline" aria-labelledby="updates-title">
          <div className="pd-section__head">
            <h2 id="updates-title" className="pd-section__title">From the school</h2>
            {sortedUpdates.length > 2 && (
              <button type="button" className="pd-link" onClick={() => openTab('updates')}>
                All {sortedUpdates.length} updates
              </button>
            )}
          </div>
          {updates.loading && <p className="pd-state">Loading updates…</p>}
          {updates.error && <InlineError error={updates.error} onRetry={updates.retry} />}
          {updates.data && sortedUpdates.length === 0 && !p.launchedAt && (
            <p className="pd-state">No updates yet. The school will post progress here.</p>
          )}
          {sortedUpdates.slice(0, 2).map((u) => (
            <UpdateCard key={u.id} update={u} />
          ))}
          {p.launchedAt && (
            <p className="pd-launch">
              <img src={timelineMarker} width={8} height={8} alt="" />
              {[shortDate(p.launchedAt), school.isVerified ? 'Verified' : null].filter(Boolean).join(' · ').toUpperCase()}
              {' · Project launched'}
            </p>
          )}
        </section>

        <section className="pd-section pd-section--supporters" aria-labelledby="supporters-title">
          <div className="pd-section__head">
            <h2 id="supporters-title" className="pd-section__title">
              A community of {p.donorCount.toLocaleString('en')}
            </h2>
            {(supporters.data?.length ?? 0) > 0 && (
              <button type="button" className="pd-link" onClick={() => openTab('supporters')}>
                View all
              </button>
            )}
          </div>
          <p className="pd-section__sub">Alumni, neighbours and friends making it possible.</p>
          {supporters.loading && <p className="pd-state">Loading supporters…</p>}
          {supporters.error && <InlineError error={supporters.error} onRetry={supporters.retry} />}
          {supporters.data?.length === 0 && <p className="pd-state">Be the first to back this project.</p>}
          <ul className="pd-supporters">
            {supporters.data?.slice(0, 3).map((s, i) => (
              <li key={`${s.displayName}-${i}`} className="pd-supporter">
                <span className="pd-supporter__avatar" aria-hidden="true">
                  {isAnonymous(s) ? '♡' : initials(s.displayName, 2)}
                </span>
                <span className="pd-supporter__who">
                  <span className="pd-supporter__name">{s.displayName}</span>
                  <span className="pd-supporter__meta">
                    {isAnonymous(s) ? 'Identity kept private' : (s.affiliation ?? 'Supporter')}
                  </span>
                </span>
                <span className="pd-supporter__amount">{naira(s.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

const SLIDE_MS = 3000

/**
 * Main photo with thumbnails. The pill on the photo is a play/pause button:
 * it plays the school's video when one was uploaded, otherwise it steps
 * through the photos.
 */
function Gallery({ media, schoolName, caption }: { media: ProjectMedia[]; schoolName: string; caption: string }) {
  const photos = media.filter((m) => m.type === 'image' && m.url)
  const video = media.find((m) => m.type === 'video' && m.url)
  const [current, setCurrent] = useState(0)
  // 'video': the video replaces the main photo; 'slideshow': photos advance.
  const [mode, setMode] = useState<'photos' | 'slideshow' | 'video'>('photos')
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [videoSeconds, setVideoSeconds] = useState<number | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // The API stores no length for videos, so read it from the file.
  const videoUrl = video?.url
  useEffect(() => {
    if (!videoUrl) return
    const probe = document.createElement('video')
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration)) setVideoSeconds(probe.duration)
    }
    probe.src = videoUrl
    return () => {
      probe.onloadedmetadata = null
      probe.removeAttribute('src')
      probe.load()
    }
  }, [videoUrl])

  useEffect(() => {
    if (mode !== 'slideshow' || photos.length < 2) return
    const timer = setInterval(() => setCurrent((i) => (i + 1) % photos.length), SLIDE_MS)
    return () => clearInterval(timer)
  }, [mode, photos.length])

  if (photos.length === 0 && !video) return null

  const showVideo = mode === 'video' && video
  const playing = video ? showVideo && videoPlaying : mode === 'slideshow'
  const canPlay = !!video || photos.length > 1

  const togglePlay = () => {
    if (video) {
      if (mode !== 'video') setMode('video') // autoPlay starts it
      else if (videoRef.current?.paused) void videoRef.current.play()
      else videoRef.current?.pause()
    } else {
      setMode(mode === 'slideshow' ? 'photos' : 'slideshow')
    }
  }

  const showPhoto = (i: number) => {
    setCurrent(i)
    setMode('photos')
    setVideoPlaying(false)
  }

  const label = video
    ? ['School film', videoSeconds ? duration(videoSeconds) : null].filter(Boolean).join(' · ')
    : 'Slideshow'
  const others = photos
    .map((m, i) => ({ m, i }))
    .filter(({ i }) => showVideo || i !== current)
    .slice(0, 3)

  return (
    <section className="pd-gallery" aria-label="Project photos and video">
      <div className="pd-gallery__main">
        {showVideo ? (
          <video
            ref={videoRef}
            src={video.url}
            autoPlay
            controls
            playsInline
            onPlay={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            onEnded={() => setVideoPlaying(false)}
          />
        ) : (
          photos.length > 0 && <img src={photos[current].url} alt={`${schoolName}, photo ${current + 1}`} />
        )}
        {!showVideo && photos.length > 0 && (
          <span className="pd-gallery__pill pd-gallery__count" aria-live={mode === 'slideshow' ? 'polite' : 'off'}>
            {current + 1} / {photos.length} photo{photos.length === 1 ? '' : 's'}
          </span>
        )}
        {canPlay && (
          <button
            type="button"
            className="pd-gallery__pill pd-gallery__play"
            onClick={togglePlay}
            aria-label={`${playing ? 'Pause' : 'Play'} ${video ? 'school film' : 'slideshow'}`}
          >
            <img src={playing ? pauseIcon : playIcon} width={13} height={13} alt="" />
            {label}
          </button>
        )}
      </div>
      {others.length > 0 && (
        <div className="pd-gallery__thumbs">
          {others.map(({ m, i }) => (
            <button key={i} type="button" className="pd-gallery__thumb" onClick={() => showPhoto(i)} aria-label={`Show photo ${i + 1}`}>
              <img src={m.url} alt="" />
            </button>
          ))}
        </div>
      )}
      {caption && <p className="pd-gallery__caption">{caption}</p>}
    </section>
  )
}

function FundingCard({ project: p, slug, verified }: { project: ProjectDetail; slug: string; verified: boolean }) {
  const { remaining, canPledge, percent, daysLeft, open } = funding(p)
  const status = remaining === 0
    ? 'Fully funded'
    : daysLeft === 0
      ? 'Campaign ended'
      : `${daysLeft} day${daysLeft === 1 ? '' : 's'} to make it happen`
  const assurance = [verified ? 'Verified school' : null, p.budgetReviewedAt ? 'Budget reviewed' : null].filter(Boolean)

  return (
    <section className="pd-funding" aria-label="Funding">
      <div className="pd-funding__status only-mobile">
        <span>{status}</span>
        <img src={clockIcon} width={17} height={17} alt="" />
      </div>
      <div>
        <p className="pd-funding__raised">{naira(p.totalRaised)}</p>
        <p className="pd-funding__target">raised of {naira(p.targetAmount)} target</p>
      </div>
      <div className="pd-progress" role="progressbar" aria-valuenow={clampPercent(percent)} aria-valuemin={0} aria-valuemax={100} aria-label={`${percent}% funded`}>
        <span style={{ width: `${clampPercent(percent)}%` }} />
      </div>
      <div className="pd-funding__metrics">
        <span className="pd-funding__pct">{percent}% funded</span>
        <span className="pd-funding__donors">
          {p.donorCount.toLocaleString('en')} donor{p.donorCount === 1 ? '' : 's'}
        </span>
      </div>

      {open ? (
        <>
          <Link className="pd-btn pd-btn--soft" to={paths.contribute(slug)}>
            Fund Partial Amount
            <img src={arrowRight} width={18} height={18} alt="" />
          </Link>
          {canPledge > 0 && (
            <div className="pd-funding__whole">
              <Link className="pd-btn pd-btn--white" to={paths.contribute(slug, canPledge)}>
                Fund Entire Project
              </Link>
              <p className="pd-funding__note">Cover the remaining {naira(canPledge)}</p>
            </div>
          )}
        </>
      ) : (
        <p className="pd-funding__closed only-desktop">{status}. Pledges are closed.</p>
      )}

      {assurance.length > 0 && (
        <p className="pd-funding__assurance">
          <img src={shieldCheck} width={17} height={17} alt="" />
          {assurance.join(' · ')}
        </p>
      )}
    </section>
  )
}

function FundingDock({ project: p, slug }: { project: ProjectDetail; slug: string }) {
  const { remaining, percent, daysLeft, open } = funding(p)
  return (
    <div className="pd-dock">
      <div className="pd-dock__inner">
        <div className="pd-dock__summary">
          <p className="pd-dock__pct">{percent}% funded</p>
          <p className="pd-dock__left">
            {remaining === 0 ? 'Fully funded' : daysLeft === 0 ? 'Campaign ended' : `${nairaShort(remaining)} to go`}
          </p>
        </div>
        {open && (
          <Link className="pd-dock__action" to={paths.contribute(slug)}>
            Fund Project
          </Link>
        )}
      </div>
    </div>
  )
}

function TabButton({ id, current, onSelect, children }: { id: Tab; current: Tab; onSelect: (t: Tab) => void; children: ReactNode }) {
  const selected = id === current
  return (
    <button
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={selected}
      aria-controls={`panel-${id}`}
      className={`pd-tab${selected ? ' pd-tab--active' : ''}`}
      onClick={() => onSelect(id)}
    >
      {children}
    </button>
  )
}

function Overview({ project: p }: { project: ProjectDetail }) {
  return (
    <div className="pd-overview">
      <h2 className="pd-section__title">{p.storyTitle ?? 'About this project'}</h2>
      {/* The school's pitch, which may use bold, italic, lists and links. */}
      <Markdown text={p.story} className="pd-overview__text" />
      {p.impact && p.impact.length > 0 && (
        <div className="pd-impact">
          {p.impact.map((m) => (
            <div key={m.label} className="pd-impact__metric">
              <p className="pd-impact__value">{m.value}</p>
              <p className="pd-impact__label">{m.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function UpdateCard({ update: u }: { update: ProjectUpdate }) {
  const photo = mediaOf(u.media).find((m) => m.type === 'image' && m.url)
  return (
    <article className="pd-update">
      <div className="pd-update__meta">
        <span>{[shortDate(u.publishedAt), u.authorRole].filter(Boolean).join(' · ').toUpperCase()}</span>
        <span className="pd-update__status">{u.status.replaceAll('_', ' ').toUpperCase()}</span>
      </div>
      <h3 className="pd-update__title">{u.title}</h3>
      <p className="pd-update__note">{u.note}</p>
      {photo && <img className="pd-update__photo" src={photo.url} alt="" />}
      {u.authorName && <p className="pd-update__by">Posted by {u.authorName}</p>}
    </article>
  )
}

function SupportersPanel({
  donorCount,
  supporters,
}: {
  donorCount: number
  supporters: { data: Supporter[] | null; error: ApiError | null; loading: boolean; retry: () => void }
}) {
  return (
    <div className="pd-backers">
      <div className="pd-backers__count">
        <span className="pd-backers__number">{donorCount.toLocaleString('en')}</span>
        <span className="pd-backers__label">supporter{donorCount === 1 ? '' : 's'}</span>
      </div>
      <Loaded result={supporters} empty="Be the first to back this project.">
        <ul className="pd-backers__list">
          {supporters.data?.map((s, i) => (
            <li key={`${s.displayName}-${i}`} className="pd-backer">
              <span className="pd-backer__avatar" aria-hidden="true">
                {isAnonymous(s) ? '?' : initials(s.displayName, 1)}
              </span>
              <span className="pd-backer__who">
                <span className="pd-backer__name">{s.displayName}</span>
                <span className="pd-backer__meta">
                  {isAnonymous(s) ? 'Name hidden' : (s.affiliation ?? 'Supporter')} · {timeAgo(s.createdAt)}
                </span>
              </span>
              <span className="pd-backer__amount">{naira(s.amount)}</span>
            </li>
          ))}
        </ul>
      </Loaded>
      <p className="pd-backers__privacy">
        <img src={privacyShield} width={20} height={20} alt="" />
        Supporters who give by name show their name, class and amount only. Payment method and account
        details are never shown.
      </p>
    </div>
  )
}

/** Loading, error and empty states around a list from useApi. */
function Loaded<T>({
  result,
  empty,
  children,
}: {
  result: { data: T[] | null; error: ApiError | null; loading: boolean; retry: () => void }
  empty: string
  children: ReactNode
}) {
  if (result.loading && !result.data) return <p className="pd-state">Loading…</p>
  if (result.error) return <InlineError error={result.error} onRetry={result.retry} />
  if (result.data?.length === 0) return <p className="pd-state">{empty}</p>
  return <>{children}</>
}

function InlineError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <p className="pd-state pd-state--error" role="alert">
      {error.message}.{' '}
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </p>
  )
}

/** A link when there is a URL, plain text otherwise (e.g. no file uploaded yet). */
function MaybeLink({ href, className, newTab, children }: { href?: string; className: string; newTab?: boolean; children: ReactNode }) {
  if (!href) return <span className={className}>{children}</span>
  return (
    <a className={className} href={href} {...(newTab ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {children}
    </a>
  )
}
