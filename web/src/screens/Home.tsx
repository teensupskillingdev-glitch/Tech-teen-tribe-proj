import { useState } from 'react'
import {
  fetchPlatformStats,
  fetchProjectCategories,
  fetchRecentPublicDonations,
  fetchUrgentProjects,
  searchProjects,
  type ProjectSort,
} from '../api'
import { Link } from 'react-router'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { useDebounced } from '../lib/useDebounced'
import { countCompact, naira, nairaCompact } from '../lib/format'
import { LogoPattern } from '../components/LogoPattern'
import {
  Chip,
  ErrorNote,
  ProjectCardView,
  SearchBox,
  SiteFooter,
  SiteHeader,
  SortSelect,
  UrgentCard,
} from '../components/Discovery'
import registerIcon from '../assets/figma/icon-register.svg'
import loginIcon from '../assets/figma/icon-login.svg'
import './Home.css'

export function Home() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [sort, setSort] = useState<ProjectSort>('most_urgent')
  const debouncedSearch = useDebounced(search.trim(), 300)

  const stats = useApi(() => fetchPlatformStats(), [])
  const urgent = useApi(() => fetchUrgentProjects(6), [])
  const categories = useApi(() => fetchProjectCategories(), [])
  const recent = useApi(() => fetchRecentPublicDonations(3), [])
  const projects = useApi(
    () => searchProjects({ search: debouncedSearch, category: category ?? undefined, sort }),
    [debouncedSearch, category, sort],
  )

  const searchBox = (className: string) => (
    <SearchBox
      className={className}
      value={search}
      onChange={setSearch}
      onSubmit={() => document.getElementById('featured-projects')?.scrollIntoView({ behavior: 'smooth' })}
    />
  )

  return (
    <div className="home">
      <SiteHeader mobileSearch={searchBox('only-mobile')} isPageTitle />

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
              <Chip key={c.id} selected={category === c.name} onClick={() => setCategory(c.name)}>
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
              <SortSelect value={sort} onChange={setSort} />
            </div>

            {projects.error && <ErrorNote error={projects.error} onRetry={projects.retry} />}
            {projects.data?.items.length === 0 && (
              <p className="state">No projects match your search yet.</p>
            )}
            <div className="project-grid">
              {projects.data?.items.map((p) => <ProjectCardView key={p.id} project={p} />)}
            </div>

            <Link className="featured__all" to={paths.projectsSearch({ search: debouncedSearch, category, sort })}>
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

          <SiteFooter />
        </section>
      </main>
    </div>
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
