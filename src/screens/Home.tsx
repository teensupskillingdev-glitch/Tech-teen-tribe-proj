import { useEffect, useState, type ReactNode } from 'react'
import {
  fetchPlatformStats,
  fetchProjectCategories,
  fetchRecentPublicDonations,
  fetchUrgentProjects,
  searchProjects,
  type ApiError,
  type ProjectCard,
  type UrgentProject,
} from '../api'
import { Link } from 'react-router'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { clampPercent, countCompact, daysLeftLabel, naira, nairaCompact } from '../lib/format'
import { LogoPattern } from '../components/LogoPattern'
import headerSchool from '../assets/figma/header-school.svg'
import searchIcon from '../assets/figma/search.svg'
import registerIcon from '../assets/figma/icon-register.svg'
import loginIcon from '../assets/figma/icon-login.svg'
import badgeCheck from '../assets/figma/badge-check.svg'
import arrowRight from '../assets/figma/arrow-right.svg'
import graduationCap from '../assets/figma/graduation-cap.svg'
import schoolSmall from '../assets/figma/school-small.svg'
import brandFrame from '../assets/figma/brand-frame.svg'
import './Home.css'


function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return debounced
}

export function Home() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const debouncedSearch = useDebounced(search.trim(), 300)

  const stats = useApi(() => fetchPlatformStats(), [])
  const urgent = useApi(() => fetchUrgentProjects(6), [])
  const categories = useApi(() => fetchProjectCategories(), [])
  const recent = useApi(() => fetchRecentPublicDonations(3), [])
  const projects = useApi(
    () => searchProjects({ search: debouncedSearch, category: category ?? undefined }),
    [debouncedSearch, category],
  )

  const searchBox = (className: string) => (
    <SearchBox className={className} value={search} onChange={setSearch} />
  )

  return (
    <div className="home">
      <header className="home-header">
        <div className="home-header__inner">
          {/* Mobile: welcome title in the blue header */}
          <div className="home-header__title only-mobile">
            <img src={headerSchool} width={39} height={36} alt="" />
            <div>
              <h1 className="home-header__name">Welcome to AlumniFund</h1>
              <p className="home-header__sub">Connecting alumni to schools</p>
            </div>
          </div>

          {/* Desktop: brand on the left, school actions on the right */}
          <div className="home-header__brand only-desktop">
            <Link className="home-header__logo" to={paths.home}>
              <img src={brandFrame} width={40} height={40} alt="" />
              AlumniFund
            </Link>
            <p className="home-header__sub">Connecting alumni to schools</p>
          </div>
          <nav className="home-header__actions only-desktop" aria-label="School accounts">
            <Link className="nav-btn nav-btn--outline" to={paths.schoolRegister}>Register as School</Link>
            <Link className="nav-btn nav-btn--solid" to={paths.schoolLogin}>Log in as School</Link>
          </nav>

          {searchBox('only-mobile')}
        </div>
      </header>

      <LogoPattern className="page-pattern only-desktop" />

      <main className="home-main">
        <div className="page-heading only-desktop">
          <h1 className="page-heading__title">Welcome to AlumniFund</h1>
          <p className="page-heading__sub">Connecting alumni to schools</p>
        </div>
        {searchBox('only-desktop')}

        <section className="hero" aria-labelledby="hero-title">
          <LogoPattern className="hero__pattern only-mobile" />
          <p className="hero__kicker">SMALL GIFTS. LASTING CHANGE.</p>
          <h2 id="hero-title" className="hero__title">
            Alumni helping their schools, one project at a time. Their tomorrow. Starts with us.
          </h2>
          <p className="hero__body">
            Back a community. Browse verified schools and fund real projects. Give anonymously or
            sign in to track your giving.
          </p>

          <div className="hero__stats" aria-busy={stats.loading}>
            <Stat value={stats.data ? nairaCompact(stats.data.totalRaised) : '–'} label="raised" />
            <Stat value={stats.data ? countCompact(stats.data.schoolsHelped) : '–'} label="schools helped" />
            <Stat value={stats.data ? countCompact(stats.data.projectCount) : '–'} label="projects" />
          </div>

          <Link className="btn btn--outline only-mobile" to={paths.schoolRegister}>
            <img src={registerIcon} width={18} height={18} alt="" />
            Register as School
          </Link>
          <Link className="btn btn--primary only-mobile" to={paths.schoolLogin}>
            <img src={loginIcon} width={18} height={18} alt="" />
            Log in as School
          </Link>
        </section>

        <section className="discover" aria-labelledby="find-title">
          <h2 id="find-title" className="discover__title">Find a project</h2>

          <h3 className="discover__subtitle">Urgent and high-impact</h3>
          <div className="urgent-row">
            {urgent.loading && <p className="state">Loading projects…</p>}
            {urgent.error && <ErrorNote error={urgent.error} onRetry={urgent.retry} />}
            {urgent.data?.map((p) => <UrgentCard key={p.id} project={p} />)}
          </div>

          <div className="chips" role="group" aria-label="Filter projects by category">
            <Chip selected={category === null} onClick={() => setCategory(null)}>
              All projects
            </Chip>
            {categories.data?.map((c) => (
              <Chip key={c.id} selected={category === c.id} onClick={() => setCategory(c.id)}>
                {c.name}
              </Chip>
            ))}
          </div>

          <div id="featured-projects" className="featured" aria-busy={projects.loading}>
            <h2 className="featured__title">Make a difference today</h2>
            <div className="featured__meta">
              <span>
                {projects.data
                  ? `${projects.data.total} verified project${projects.data.total === 1 ? '' : 's'}`
                  : ' '}
              </span>
              <span className="featured__sort">Most urgent ⌄</span>
            </div>

            {projects.error && <ErrorNote error={projects.error} onRetry={projects.retry} />}
            {projects.data?.items.length === 0 && (
              <p className="state">No projects match your search yet.</p>
            )}
            <div className="project-grid">
              {projects.data?.items.map((p) => <ProjectCardView key={p.id} project={p} />)}
            </div>

            <Link className="featured__all" to={paths.projects}>
              Explore all projects →
            </Link>
          </div>

          <h2 className="recent__title">Recent Alumni &amp; Donor contributions</h2>
          <ul className="recent">
            {recent.loading && <li className="state">Loading…</li>}
            {recent.error && (
              <li>
                <ErrorNote error={recent.error} onRetry={recent.retry} />
              </li>
            )}
            {recent.data?.map((d, i) => (
              <li key={`${d.displayName}-${i}`} className="recent__item">
                <div className="recent__row">
                  <div>
                    <p className="recent__name">{d.displayName}</p>
                    <p className="recent__school">{d.schoolName}</p>
                  </div>
                  <p className="recent__amount">{naira(d.amount)}</p>
                </div>
                {d.dedication && <p className="recent__note">“{d.dedication}”</p>}
              </li>
            ))}
          </ul>

          <aside className="invite">
            <img src={graduationCap} width={28} height={28} alt="" />
            <p className="invite__text">Give back to where you began.</p>
          </aside>

          <footer className="home-footer">
            <div className="home-footer__brand">
              <span className="home-footer__mark">
                <img src={schoolSmall} width={19} height={19} alt="" />
              </span>
              Alumnifund
            </div>
            <p className="home-footer__tagline">A stronger school. A brighter tomorrow.</p>
            <Link to={paths.trust}>Trust &amp; safety</Link>
            <Link to={paths.about}>About Alumnifund</Link>
            <Link to={paths.help}>Help</Link>
            <p className="home-footer__legal">© 2026 Alumnifund · Privacy · Terms</p>
          </footer>
        </section>
      </main>
    </div>
  )
}

function SearchBox({
  className,
  value,
  onChange,
}: {
  className: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <form
      className={`home-search ${className}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        document.getElementById('featured-projects')?.scrollIntoView({ behavior: 'smooth' })
      }}
    >
      <img src={searchIcon} width={18} height={18} alt="" />
      <input
        type="search"
        aria-label="Search school, location or keyword"
        placeholder="Search school, location or keyword"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </form>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="stat">
      <p className="stat__value">{value}</p>
      <p className="stat__label">{label}</p>
    </div>
  )
}

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className={`chip${selected ? ' chip--selected' : ''}`} aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  )
}

function Progress({ percent, className }: { percent: number; className: string }) {
  const value = clampPercent(percent)
  return (
    <div className={className} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={`${value}% funded`}>
      <span style={{ width: `${value}%` }} />
    </div>
  )
}

function UrgentCard({ project }: { project: UrgentProject }) {
  return (
    <Link className="urgent-card" to={paths.project(project.slug)}>
      <div className="urgent-card__photo">
        <img src={project.coverImageUrl} alt="" />
      </div>
      <div className="urgent-card__tags">
        <span className="tag tag--urgent">Urgent</span>
        <span className="tag">{daysLeftLabel(project.daysLeft)}</span>
      </div>
      <p className="urgent-card__title">{project.title}</p>
      <p className="urgent-card__school">
        {project.schoolName} · {project.location}
      </p>
      <Progress percent={project.percentFunded} className="urgent-card__progress" />
    </Link>
  )
}

const priorityLabel = { urgent: 'Urgent', high_impact: 'High impact' } as const

function ProjectCardView({ project }: { project: ProjectCard }) {
  const pill = project.priority
    ? `${priorityLabel[project.priority]} · ${project.categoryName}`
    : project.categoryName
  return (
    <article className="project-card">
      <div className="project-card__cover">
        <img src={project.coverImageUrl} alt="" />
        <span className="project-card__pill">{pill}</span>
      </div>
      <div className="project-card__body">
        <p className="project-card__school">
          {project.isSchoolVerified && <img src={badgeCheck} width={16} height={16} alt="Verified school" />}
          {project.schoolName}
        </p>
        <p className="project-card__location">{project.location}</p>
        <h3 className="project-card__headline">{project.headline}</h3>
        <p className="project-card__pitch">{project.pitch}</p>
        <Progress percent={project.percentFunded} className="project-card__progress" />
        <div className="project-card__totals">
          <span className="project-card__raised">{naira(project.totalRaised)}</span>
          <span className="project-card__pct">{clampPercent(project.percentFunded)}% funded</span>
        </div>
        <div className="project-card__goal">
          <span>of {naira(project.targetAmount)} goal</span>
          <span>{daysLeftLabel(project.daysLeft)}</span>
        </div>
        <Link className="project-card__action" to={paths.project(project.slug)}>
          View Project
          <img src={arrowRight} width={18} height={18} alt="" />
        </Link>
      </div>
    </article>
  )
}

function ErrorNote({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <p className="state state--error" role="alert">
      {error.message}.{' '}
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </p>
  )
}
