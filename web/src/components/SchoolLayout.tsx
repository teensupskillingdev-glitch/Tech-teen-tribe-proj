import type { ReactNode } from 'react'
import { Link, Navigate, NavLink, Outlet } from 'react-router'
import { fetchMySchoolProfile, fetchMyToEmailCount, fetchMyVerificationStatus } from '../api'
import { SchoolAreaContext, initials, useGoBack, useLeaveSchool, useSchoolArea } from '../lib/schoolArea'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import chevronLeftWhite from '../assets/figma/chevron-left-white.svg'
import chevronLeftDark from '../assets/school/chevron-left-dark.svg'
import tabProjects from '../assets/school/tab-projects.svg'
import tabDonations from '../assets/school/tab-donations.svg'
import tabDonors from '../assets/school/tab-donors.svg'
import tabInbox from '../assets/school/tab-inbox.svg'
import tabProfile from '../assets/school/tab-profile.svg'
import './SchoolLayout.css'

// ---------------------------------------------------------------------------
// The signed-in school's area. RequireSchool has already checked the role;
// this checks that an admin has approved the school, then loads the profile
// (name for the header initials) and the Inbox badge once for every screen.

/** Layout route for every /school screen except "Awaiting confirmation". */
export function SchoolArea() {
  const status = useApi(() => fetchMyVerificationStatus(), [])
  const profile = useApi(() => fetchMySchoolProfile(), [])
  const toEmail = useApi(() => fetchMyToEmailCount(), [])

  if (status.loading && !status.data) return <p role="status" className="guard-note">Loading your school…</p>
  if (status.error) {
    return (
      <div role="alert" className="guard-note">
        <p>We couldn’t load your school: {status.error.message}.</p>
        <button type="button" onClick={status.retry}>
          Try again
        </button>
      </div>
    )
  }
  if (status.data && status.data.status !== 'approved') return <Navigate to={paths.schoolVerification} replace />

  return (
    <SchoolAreaContext.Provider
      value={{
        profile: profile.data,
        toEmail: toEmail.data?.toEmail ?? 0,
        refreshProfile: profile.retry,
        refreshToEmail: toEmail.retry,
      }}
    >
      <Outlet />
    </SchoolAreaContext.Provider>
  )
}

// ---------------------------------------------------------------------------
// Page frames

type Tab = 'projects' | 'donations' | 'donors' | 'inbox' | 'profile'

const tabs: { id: Tab; label: string; to: string; icon: string }[] = [
  { id: 'projects', label: 'Projects', to: paths.schoolDashboard, icon: tabProjects },
  { id: 'donations', label: 'Donations', to: paths.schoolDonations, icon: tabDonations },
  { id: 'donors', label: 'Donors', to: paths.schoolDonors, icon: tabDonors },
  { id: 'inbox', label: 'Inbox', to: paths.schoolInbox, icon: tabInbox },
  { id: 'profile', label: 'Profile', to: paths.schoolProfile, icon: tabProfile },
]

type FrameProps = {
  title: string
  subtitle?: string
  children: ReactNode
}

/**
 * Tab screens (Dashboard, Donations, Donors, Inbox, Profile): the blue header
 * with the school's initials, and the tab bar at the bottom.
 */
export function SchoolTabPage({ title, subtitle, tab, children }: FrameProps & { tab: Tab }) {
  const { profile, toEmail } = useSchoolArea()
  return (
    <div className="sc-page sc-page--tabs">
      <header className="sc-header">
        <div className="sc-header__inner">
          <span className="sc-avatar" aria-hidden="true">
            {profile?.logoUrl ? <img src={profile.logoUrl} alt="" /> : initials(profile?.name)}
          </span>
          <div className="sc-header__text">
            <h1 className="sc-header__title">{title}</h1>
            {subtitle && <p className="sc-header__sub">{subtitle}</p>}
          </div>
        </div>
      </header>
      <main className="sc-main">{children}</main>
      <nav className="sc-tabs" aria-label="School">
        {tabs.map((t) => (
          <NavLink key={t.id} to={t.to} end className={`sc-tab${t.id === tab ? ' is-active' : ''}`} aria-current={t.id === tab ? 'page' : undefined}>
            <span className="sc-tab__icon" style={{ maskImage: `url("${t.icon}")`, WebkitMaskImage: `url("${t.icon}")` }} aria-hidden="true" />
            <span className="sc-tab__label">{t.label}</span>
            {t.id === 'inbox' && toEmail > 0 && (
              <span className="sc-tab__badge">
                {toEmail}
                <span className="visually-hidden"> to email</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

/**
 * Screens opened from a project (Create, Edit, View, Post update, Alumni
 * donors): title and "Return home" in the header, Back above the content.
 */
export function SchoolSubPage({
  title,
  subtitle,
  backTo,
  showBack = true,
  children,
}: FrameProps & { backTo: string; showBack?: boolean }) {
  const goBack = useGoBack(backTo)
  return (
    <div className="sc-page">
      <header className="sc-header">
        <div className="sc-header__inner sc-header__inner--sub">
          <div className="sc-header__text">
            <h1 className="sc-header__title">{title}</h1>
            {subtitle && <p className="sc-header__sub sc-header__sub--light">{subtitle}</p>}
          </div>
          <Link className="sc-header__home" to={paths.schoolDashboard}>
            Return home
          </Link>
        </div>
      </header>
      <main className="sc-main">
        {showBack && (
          <button type="button" className="sc-back" onClick={goBack}>
            <img src={chevronLeftDark} width={22} height={22} alt="" />
            Back
          </button>
        )}
        {children}
      </main>
    </div>
  )
}

/** Pledge detail: the giver as the header, with the school's initials. */
export function SchoolPledgePage({ title, subtitle, children }: FrameProps) {
  const { profile } = useSchoolArea()
  const goBack = useGoBack(paths.schoolInbox)
  return (
    <div className="sc-page">
      <header className="sc-header">
        <div className="sc-header__inner">
          <span className="sc-avatar" aria-hidden="true">
            {profile?.logoUrl ? <img src={profile.logoUrl} alt="" /> : initials(profile?.name)}
          </span>
          <div className="sc-header__text">
            <h1 className="sc-header__title sc-header__title--lg">{title}</h1>
            {subtitle && <p className="sc-header__sub">{subtitle}</p>}
          </div>
        </div>
      </header>
      <main className="sc-main">
        <button type="button" className="sc-back" onClick={goBack}>
          <img src={chevronLeftDark} width={22} height={22} alt="" />
          Back
        </button>
        {children}
      </main>
    </div>
  )
}

/** Register and "Awaiting confirmation": Back and a centred title in the bar. */
export function SchoolAuthPage({ title, backTo, children }: { title: string; backTo: string; children: ReactNode }) {
  const goBack = useLeaveSchool(backTo)
  return (
    <div className="sc-page sc-page--auth">
      <header className="sc-authbar">
        <div className="sc-authbar__inner">
          <button type="button" className="sc-authbar__back" onClick={goBack}>
            <img src={chevronLeftWhite} width={22} height={22} alt="" />
            Back
          </button>
          <h1 className="sc-authbar__title">{title}</h1>
        </div>
      </header>
      <main className="sc-auth-main">
        <div className="sc-auth-card">{children}</div>
      </main>
    </div>
  )
}
