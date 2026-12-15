import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { fetchCurrentUser, logout } from '../api'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'

/**
 * Wraps every admin screen: the signed-in user's role must be "admin".
 * This only keeps the screens tidy; the real lock is requireRole('admin')
 * on the Express server.
 *
 * - Not signed in: sent to /login, remembering the page they wanted.
 * - Signed in with another role (a school account): signed out of this app first.
 * - The check itself fails (network, server error): an error with a retry,
 *   so an outage does not look like being signed out.
 */
export function RequireAdmin() {
  const location = useLocation()
  const { data: user, error, loading, retry } = useApi(() => fetchCurrentUser(), [])
  const wrongRole = !!user && user.role !== 'admin'
  const [signedOut, setSignedOut] = useState(false)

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

  if (loading || (wrongRole && !signedOut)) {
    return <p role="status" className="guard-note">Checking your sign-in…</p>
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

  if (!user || wrongRole) {
    return <Navigate to={paths.login} replace state={{ from: location.pathname }} />
  }

  return <Outlet context={user} />
}
