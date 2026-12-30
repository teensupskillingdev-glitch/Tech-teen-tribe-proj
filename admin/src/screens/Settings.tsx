import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router'
import { logout, type CurrentUser } from '../api'
import { AdminTabPage } from '../components/AdminLayout'
import { initials } from '../lib/format'
import { paths } from '../paths'
import './Admin.css'

/** "Settings" (iPhone 62, MacBook 37): who is signed in, project categories, the Help and Terms pages, sign out. */
export function Settings() {
  const user = useOutletContext<CurrentUser>()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const name = user.username || 'Admin'

  const signOut = async () => {
    setBusy(true)
    await logout()
    navigate(paths.login, { replace: true })
  }

  return (
    <AdminTabPage title="Settings" subtitle="Your account and support">
      <section className="ad-card st-profile" aria-label="Signed in as">
        <span className="st-avatar" aria-hidden="true">
          {initials(name)}
        </span>
        <div className="st-profile__text">
          <p className="st-profile__name">{name}</p>
          <p className="st-profile__email">{user.email}</p>
          <span className="ad-badge ad-badge--green">Signed in as Admin</span>
        </div>
      </section>

      <h2 className="ad-section-title">Platform</h2>
      <ul className="ad-card st-links">
        <li>
          <Link to={paths.categories}>
            Project categories <span aria-hidden="true">›</span>
          </Link>
        </li>
      </ul>

      <h2 className="ad-section-title">Support</h2>
      <ul className="ad-card st-links">
        <li>
          <Link to={paths.help}>
            Help and FAQs <span aria-hidden="true">›</span>
          </Link>
        </li>
        <li>
          <Link to={paths.terms}>
            Terms and privacy <span aria-hidden="true">›</span>
          </Link>
        </li>
      </ul>

      <button type="button" className="ad-btn ad-btn--primary ad-btn--block" onClick={signOut} disabled={busy}>
        {busy ? 'Signing out…' : 'Sign out'}
      </button>

      <p className="st-version">Alumnifund v{__APP_VERSION__}</p>
    </AdminTabPage>
  )
}
