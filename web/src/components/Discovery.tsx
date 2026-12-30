// Pieces shared by Home and Explore all projects.
import { type ReactNode, useId } from 'react'
import { Link } from 'react-router'
import type { ApiError, ProjectCard, ProjectSort, UrgentProject } from '../api'
import { paths } from '../paths'
import { clampPercent, daysLeftLabel, naira } from '../lib/format'
import { sortOptions } from '../lib/projectSort'
import { plainText } from '../lib/markdownText'
import { Dropdown } from './Dropdown'
import headerSchool from '../assets/figma/header-school.svg'
import searchIcon from '../assets/figma/search.svg'
import badgeCheck from '../assets/figma/badge-check.svg'
import arrowRight from '../assets/figma/arrow-right.svg'
import graduationCap from '../assets/figma/graduation-cap.svg'
import schoolSmall from '../assets/figma/school-small.svg'
import brandFrame from '../assets/figma/brand-frame.svg'
import './Discovery.css'

/**
 * Blue header. Mobile: welcome title with `mobileSearch` under it. Desktop:
 * brand on the left, school sign-up and log-in on the right.
 */
export function SiteHeader({ mobileSearch, isPageTitle = false }: { mobileSearch: ReactNode; isPageTitle?: boolean }) {
  // On Home the welcome line is the mobile page title; other pages have their own.
  const Name = isPageTitle ? 'h1' : 'p'
  return (
    <header className="home-header">
      <div className="home-header__inner">
        <div className="home-header__title only-mobile">
          <img src={headerSchool} width={39} height={36} alt="" />
          <div>
            <Name className="home-header__name">Welcome to AlumniFund</Name>
            <p className="home-header__sub">Connecting alumni to schools</p>
          </div>
        </div>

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

        {mobileSearch}
      </div>
    </header>
  )
}

export function SearchBox({
  className,
  value,
  onChange,
  onSubmit,
}: {
  className: string
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
}) {
  return (
    <form
      className={`home-search ${className}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.()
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

export function Chip({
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

export function Progress({ percent, className }: { percent: number; className: string }) {
  const value = clampPercent(percent)
  return (
    <div className={className} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={`${value}% funded`}>
      <span style={{ width: `${value}%` }} />
    </div>
  )
}

export function UrgentCard({ project }: { project: UrgentProject }) {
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

export function ProjectCardView({ project }: { project: ProjectCard }) {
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
        <p className="project-card__pitch">{plainText(project.pitch)}</p>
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

/** "Most urgent ⌄": orders the "Make a difference today" list. */
export function SortSelect({ value, onChange }: { value: ProjectSort; onChange: (sort: ProjectSort) => void }) {
  const labelId = useId()
  return (
    <div className="sort">
      <span className="visually-hidden" id={labelId}>
        Sort projects
      </span>
      <Dropdown options={sortOptions} value={value} onChange={onChange} labelId={labelId} />
    </div>
  )
}

export function ErrorNote({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <p className="state state--error" role="alert">
      {error.message}.{' '}
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </p>
  )
}

/** "Give back to where you began." card and the site footer. */
export function SiteFooter() {
  return (
    <>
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
        <Link to={paths.help}>Help and FAQs</Link>
        <p className="home-footer__legal">
          © 2026 Alumnifund · <Link to={paths.terms}>Terms and privacy</Link>
        </p>
      </footer>
    </>
  )
}
