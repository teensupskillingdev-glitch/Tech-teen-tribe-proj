import type { ReactNode } from 'react'
import type { ApiError } from '../api'
import { Link, useNavigate } from 'react-router'
import { paths } from '../paths'
import { LogoPattern } from './LogoPattern'
import brandFrame from '../assets/figma/brand-frame.svg'
import chevronLeftWhite from '../assets/figma/chevron-left-white.svg'
import chevronLeftBlue from '../assets/figma/chevron-left-blue.svg'
import './FlowPage.css'

type Props = {
  /** Mobile bar title, e.g. "Contribute". */
  barTitle: string
  /** Desktop page heading, e.g. "Share project". */
  heading: string
  /** Where Back goes when there is no page to go back to (a fresh link). */
  backTo: string
  children: ReactNode
}

/**
 * Frame for the contribute and share pages: a blue bar with Back on mobile;
 * the brand header, Back and a page heading on desktop; the logo pattern.
 */
export function FlowPage({ barTitle, heading, backTo, children }: Props) {
  const navigate = useNavigate()
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(backTo)
  }

  return (
    <div className="flow">
      <header className="flow-header">
        <div className="flow-bar only-mobile">
          <button type="button" className="flow-bar__back" onClick={goBack}>
            <img src={chevronLeftWhite} width={22} height={22} alt="" />
            Back
          </button>
          <h1 className="flow-bar__title">{barTitle}</h1>
        </div>

        <div className="flow-nav only-desktop">
          <Link className="flow-nav__logo" to={paths.home}>
            <img src={brandFrame} width={40} height={40} alt="" />
            AlumniFund
          </Link>
          <p className="flow-nav__sub">Connecting alumni to schools</p>
        </div>
      </header>

      <LogoPattern className="flow-pattern" />

      <main className="flow-main">
        <div className="flow-heading only-desktop">
          <button type="button" className="flow-heading__back" onClick={goBack}>
            <img src={chevronLeftBlue} width={16} height={16} alt="" />
            Back
          </button>
          <h1 className="flow-heading__title">{heading}</h1>
        </div>
        {children}
      </main>
    </div>
  )
}

/** Load failure: a missing project or reference, or a network error. */
export function FlowError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  if (error.status === 404) {
    return (
      <div className="cf-state">
        <p className="cf-state__title">We can’t find this page</p>
        <p>The link may be mistyped, or the project may have closed.</p>
        <Link to={paths.home}>Browse projects</Link>
      </div>
    )
  }
  return (
    <p className="cf-state cf-state--error" role="alert">
      {error.message}.{' '}
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </p>
  )
}
