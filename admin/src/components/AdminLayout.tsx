import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { paths } from '../paths'
import { useGoBack } from '../lib/nav'
import type { Tone } from '../lib/format'
import tabOverview from '../assets/tab-overview.svg'
import tabModeration from '../assets/tab-moderation.png'
import tabSchool from '../assets/tab-school.svg'
import tabSettings from '../assets/tab-settings.svg'
import fabNote from '../assets/fab-note.svg'
import chevronLeft from '../assets/chevron-left-blue.svg'
import './AdminLayout.css'

const tabs = [
  { to: paths.overview, label: 'Overview', icon: tabOverview, end: true },
  { to: paths.projects, label: 'Project moderation', icon: tabModeration, end: false },
  { to: paths.schools, label: 'School', icon: tabSchool, end: false },
  { to: paths.settings, label: 'Settings', icon: tabSettings, end: false },
]

type HeaderProps = { title: string; subtitle?: ReactNode }

function Header({ title, subtitle, onBack }: HeaderProps & { onBack?: () => void }) {
  return (
    <header className="ad-header">
      <div className="ad-header__inner">
        <div className="ad-header__text">
          <p className="ad-header__eyebrow">Alumnifund · Admin</p>
          <h1 className="ad-header__title">{title}</h1>
          {subtitle && <p className="ad-header__sub">{subtitle}</p>}
        </div>
        {onBack && (
          <button type="button" className="ad-header__back only-mobile" onClick={onBack}>
            Go back
          </button>
        )}
      </div>
    </header>
  )
}

/** A screen with the bottom tabs: Overview, Project moderation, School, Settings. */
export function AdminTabPage({
  title,
  subtitle,
  children,
  fab,
}: HeaderProps & { children: ReactNode; fab?: { to: string; label: string } }) {
  return (
    <div className={`ad-page ad-page--tabs${fab ? ' ad-page--fab' : ''}`}>
      <Header title={title} subtitle={subtitle} />
      <main className="ad-main">{children}</main>
      {fab && (
        <Link className="ad-fab" to={fab.to} aria-label={fab.label} title={fab.label}>
          <img src={fabNote} width={26} height={26} alt="" />
        </Link>
      )}
      <nav className="ad-tabs" aria-label="Admin sections">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className="ad-tab">
            <span className="ad-tab__icon" style={{ maskImage: `url("${t.icon}")`, WebkitMaskImage: `url("${t.icon}")` }} />
            <span className="ad-tab__label">{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

/**
 * A screen reached from another one: "Go back" in the header on phones,
 * "‹ Back" above the content on wider screens, as in the designs.
 */
export function AdminSubPage({
  title,
  subtitle,
  backTo,
  confirmLeave,
  children,
}: HeaderProps & {
  backTo: string
  /** Asked before Back leaves, e.g. while there are unsaved changes. */
  confirmLeave?: string
  children: ReactNode
}) {
  const leave = useGoBack(backTo)
  const goBack = () => {
    if (!confirmLeave || window.confirm(confirmLeave)) leave()
  }
  return (
    <div className="ad-page">
      <Header title={title} subtitle={subtitle} onBack={goBack} />
      <main className="ad-main">
        <button type="button" className="ad-back only-desktop" onClick={goBack}>
          <img src={chevronLeft} width={16} height={16} alt="" />
          Back
        </button>
        {children}
      </main>
    </div>
  )
}

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`ad-badge ad-badge--${tone}`}>{children}</span>
}

/** A row of filter chips; the selected one is filled. */
export function Chips<T extends string>({
  value,
  options,
  onChange,
  label,
  variant = 'tint',
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  label: string
  variant?: 'tint' | 'outline'
}) {
  return (
    <div className={`ad-chips ad-chips--${variant}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="ad-chip"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Loading, error with retry, or the content. */
export function Loadable({
  loading,
  error,
  retry,
  children,
}: {
  loading: boolean
  error: { message: string } | null
  retry: () => void
  children: ReactNode
}) {
  if (error) {
    return (
      <div role="alert" className="ad-state">
        <p>Couldn't load this: {error.message}.</p>
        <button type="button" className="ad-link" onClick={retry}>
          Try again
        </button>
      </div>
    )
  }
  if (loading) {
    return (
      <p role="status" className="ad-state">
        Loading…
      </p>
    )
  }
  return <>{children}</>
}
