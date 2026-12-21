import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchProjectCategories, fetchUrgentProjects, type ProjectSort } from '../api'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { useDebounced } from '../lib/useDebounced'
import { useProjectPages } from '../lib/useProjectPages'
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
import { isProjectSort } from '../lib/projectSort'
import chevronLeft from '../assets/figma/chevron-left-blue.svg'
import './Explore.css'

/**
 * "Explore all projects" (/projects): every verified project, searchable and
 * filtered by category, a page at a time. Filters live in the URL
 * (/projects?search=roof&category=Infrastructure) so they survive Back,
 * refresh and shared links.
 */
export function Explore() {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const category = params.get('category')
  const sortParam = params.get('sort')
  const sort = isProjectSort(sortParam) ? sortParam : 'most_urgent'

  // The box updates as you type; the URL (and the search) follows 300ms later.
  const [query, setQuery] = useState(search)
  const debouncedQuery = useDebounced(query.trim(), 300)

  // When the URL changes from outside (Back, a link), show its search in the box.
  const [urlSearch, setUrlSearch] = useState(search)
  if (search !== urlSearch) {
    setUrlSearch(search)
    if (search !== query.trim()) setQuery(search)
  }

  useEffect(() => {
    // Wait until typing has settled, so a stale value never overwrites the URL.
    if (debouncedQuery !== query.trim() || debouncedQuery === search) return
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (debouncedQuery) next.set('search', debouncedQuery)
        else next.delete('search')
        return next
      },
      { replace: true },
    )
  }, [debouncedQuery, query, search, setParams])

  // Decided: the category filter is the category's name.
  const chooseCategory = (name: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (name) next.set('category', name)
      else next.delete('category')
      return next
    })

  const chooseSort = (next: ProjectSort) =>
    setParams((prev) => {
      const nextParams = new URLSearchParams(prev)
      if (next === 'most_urgent') nextParams.delete('sort')
      else nextParams.set('sort', next)
      return nextParams
    })

  const urgent = useApi(() => fetchUrgentProjects(6), [])
  const categories = useApi(() => fetchProjectCategories(), [])
  const projects = useProjectPages({ search: search || undefined, category: category ?? undefined, sort })

  const searchBox = (className: string) => (
    <SearchBox
      className={className}
      value={query}
      onChange={setQuery}
      onSubmit={() => document.getElementById('all-projects')?.scrollIntoView({ behavior: 'smooth' })}
    />
  )

  return (
    <div className="home">
      <SiteHeader mobileSearch={searchBox('only-mobile')} />

      <LogoPattern className="page-pattern only-desktop" />
      <LogoPattern className="explore__pattern only-mobile" />

      <main className="home-main">
        {searchBox('only-desktop')}

        <section className="discover explore" aria-labelledby="explore-title">
          <Link className="explore__back" to={paths.home}>
            <img src={chevronLeft} width={22} height={22} alt="" />
            Return back to discovery
          </Link>

          <h1 id="explore-title" className="discover__title">Explore all projects</h1>

          <h2 className="discover__subtitle">Urgent and high-impact</h2>
          <div className="urgent-row">
            {urgent.loading && <p className="state">Loading projects…</p>}
            {urgent.error && <ErrorNote error={urgent.error} onRetry={urgent.retry} />}
            {urgent.data?.map((p) => <UrgentCard key={p.id} project={p} />)}
          </div>

          <div className="chips" role="group" aria-label="Filter projects by category">
            <Chip selected={category === null} onClick={() => chooseCategory(null)}>
              All projects
            </Chip>
            {categories.data?.map((c) => (
              <Chip key={c.id} selected={category === c.name} onClick={() => chooseCategory(c.name)}>
                {c.name}
              </Chip>
            ))}
          </div>

          <div id="all-projects" className="featured" aria-busy={projects.loading || projects.loadingMore}>
            <h2 className="featured__title only-desktop">Make a difference today</h2>
            <div className="featured__meta">
              <span>
                {projects.total !== null
                  ? `${projects.total.toLocaleString('en')} verified project${projects.total === 1 ? '' : 's'}`
                  : ' '}
              </span>
              <SortSelect value={sort} onChange={chooseSort} />
            </div>

            {projects.loading && <p className="state">Loading projects…</p>}
            {projects.total === 0 && (
              <p className="state">
                No projects match {search ? `“${search}”` : 'this filter'} yet.{' '}
                {(search || category) && (
                  <button
                    type="button"
                    className="explore__clear"
                    onClick={() => {
                      setQuery('')
                      setParams({}, { replace: true })
                    }}
                  >
                    Show all projects
                  </button>
                )}
              </p>
            )}
            <div className="project-grid">
              {projects.items.map((p) => (
                <ProjectCardView key={p.id} project={p} />
              ))}
            </div>

            {projects.error && <ErrorNote error={projects.error} onRetry={projects.retry} />}
            {projects.loadingMore && <p className="state">Loading more projects…</p>}
            {projects.hasMore && !projects.loadingMore && (
              <button type="button" className="explore__more" onClick={projects.loadMore}>
                Load more projects
              </button>
            )}
          </div>

          <SiteFooter />
        </section>
      </main>
    </div>
  )
}
