import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { fetchAdminAccess, logout } from '../api'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import { AdminSplash } from './AdminSplash'

/** Keeps the loading screen up long enough not to flash. */
const MIN_SPLASH_MS = 900

/**
 * Wraps every admin screen: the signed-in user's role must be "admin".
 * This only keeps the screens tidy; the real lock is requireRole('admin')
 * on the Express server.
 *
 * - Not signed in: sent to /login, remembering the page they wanted.
 * - Signed in with the password but not the authenticator code: sent to
 *   /login too, which opens straight on the second step.
 * - Signed in with another role (a school account): signed out of this app first.
 * - The check itself fails (network, server error): an error with a retry,
 *   so an outage does not look like being signed out.
 *
 * While it checks, the admin splash is the loading screen. This route stays
 * mounted while moving between admin pages, so it shows only on opening.
 */
export function RequireAdmin() {
  const location = useLocation()
  const { data: access, error, loading, retry } = useApi(() => fetchAdminAccess(), [])
  const user = access?.user
  const wrongRole = !!user && user.role !== 'admin'
  const needsSecondStep = !!access && !wrongRole && access.mfa.kind !== 'done'
  const [signedOut, setSignedOut] = useState(false)
  const [splashDone, setSplashDone] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), MIN_SPLASH_MS)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!wrongRole) return
    let current = true
    logout().then(() => {
      if (current) setSignedOut(true)
    })
    return () => {
      current = false
    }
  }, [wrongRole])

  if (loading || !splashDone || (wrongRole && !signedOut)) {
    return <AdminSplash />
  }

  const signedOutError = error?.status === 401 || error?.status === 403
  if (error && !signedOutError) {
    return (
      <div role="alert" className="guard-note">
        <p>We couldn't check your sign-in: {error.message}.</p>
        <button type="button" onClick={retry}>Try again</button>
      </div>
    )
  }

  if (!user || wrongRole || needsSecondStep) {
    return <Navigate to={paths.login} replace state={{ from: location.pathname }} />
  }

  return <Outlet context={user} />
}
