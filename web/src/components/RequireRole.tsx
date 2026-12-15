import { Navigate, Outlet, useLocation } from 'react-router'
import { fetchCurrentUser, type CurrentUser } from '../api'
import { useApi } from '../lib/useApi'

/**
 * Wraps a group of routes that need a signed-in user with `role`.
 * Anyone else is sent to `loginPath`, with the page they wanted kept in
 * location state (`from`) so the login screen can send them back after.
 */
export function RequireRole({ role, loginPath }: { role: CurrentUser['role']; loginPath: string }) {
  const location = useLocation()
  const { data: user, loading } = useApi(() => fetchCurrentUser(), [])

  if (loading) {
    return (
      <p role="status" style={{ padding: 24, color: 'var(--af-muted)' }}>
        Checking your sign-in…
      </p>
    )
  }

  if (user?.role !== role) {
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />
  }

  return <Outlet context={user} />
}
