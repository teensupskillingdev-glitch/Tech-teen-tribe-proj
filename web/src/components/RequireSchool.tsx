import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { fetchCurrentUser, logout } from '../api'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'

/**
 * Route guard for the school screens: the signed-in user's role must be
 * "school". This only keeps the screens tidy; the real lock is
 * requireRole('school') on the Express server.
 *
 * - Not signed in: sent to the school login, remembering the page they wanted.
 * - Signed in with another role (an admin account): signed out of this app first.
 * - The check itself fails (network, server error): an error with a retry,
 *   so an outage does not look like being signed out.
 */
export function RequireSchool() {
  const location = useLocation()
  const { data: user, error, loading, retry } = useApi(() => fetchCurrentUser(), [])
  const wrongRole = !!user && user.role !== 'school'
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
    return <Navigate to={paths.schoolLogin} replace state={{ from: location.pathname }} />
  }

  return <Outlet context={user} />
}
