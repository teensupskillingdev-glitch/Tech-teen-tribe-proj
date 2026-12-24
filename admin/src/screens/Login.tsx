import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { fetchAdminAccess, fetchMfaStep, loginAdmin, logout, type MfaStep } from '../api'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import eye from '../assets/eye.svg'
import { TwoStepSignIn } from './TwoStepSignIn'
import './Admin.css'

/**
 * "Admin sign in" (iPhone 42, Desktop splash). loginAdmin signs in with
 * Supabase Auth, checks the role is admin and honours "Keep me signed in".
 * Then the second step (TwoStepSignIn): the authenticator app code, or
 * setting one up on the first sign-in. An admin who left halfway (signed in
 * with the password only) comes back straight to the second step.
 */
export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const afterSignIn = from && from !== paths.login ? from : paths.overview
  const me = useApi(() => fetchAdminAccess(), [])
  // The second step to show after the password, if any
  const [mfa, setMfa] = useState<Exclude<MfaStep, { kind: 'done' }> | null>(null)
  // "Use a different account" was pressed: don't resume a half-finished sign-in
  const [cancelled, setCancelled] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [keep, setKeep] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your work email and password.')
      return
    }
    setError('')
    setBusy(true)
    const res = await loginAdmin(email.trim(), password, keep)
    if (res.error) {
      setBusy(false)
      setError(res.error.message)
      return
    }
    const step = await fetchMfaStep()
    setBusy(false)
    if (step.error) {
      setError(step.error.message)
      return
    }
    if (step.data.kind === 'done') {
      navigate(afterSignIn, { replace: true })
      return
    }
    setPassword('')
    setCancelled(false)
    setMfa(step.data)
  }

  const cancelSecondStep = async () => {
    setMfa(null)
    setCancelled(true)
    await logout()
  }

  const access = me.data
  const isAdmin = access?.user.role === 'admin'

  // Already signed in as an admin, both steps done: straight to the screens.
  if (isAdmin && access.mfa.kind === 'done' && !busy && !mfa && !cancelled) {
    return <Navigate to={afterSignIn} replace />
  }

  const secondStep = mfa ?? (isAdmin && access.mfa.kind !== 'done' && !cancelled ? access.mfa : null)
  if (secondStep) {
    return (
      <TwoStepSignIn
        step={secondStep}
        onDone={() => navigate(afterSignIn, { replace: true })}
        onCancel={cancelSecondStep}
      />
    )
  }

  return (
    <div className="al-page">
      <main className="al-card">
        <div className="al-intro">
          <p className="al-eyebrow">Admin sign in</p>
          <h1 className="al-title">Welcome back.</h1>
          <p className="al-sub">Sign in with your Alumnifund Admin account.</p>
        </div>

        <form className="al-form" onSubmit={submit} noValidate>
          <div className="al-field">
            <label className="al-label" htmlFor="al-email">
              Work email
            </label>
            <input
              id="al-email"
              className="al-input"
              type="email"
              autoComplete="username"
              placeholder="admin@alumnifund.example"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? 'al-error' : undefined}
            />
          </div>

          <div className="al-field">
            <label className="al-label" htmlFor="al-password">
              Password
            </label>
            <div className="al-password">
              <input
                id="al-password"
                className="al-input"
                type={shown ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!error || undefined}
                aria-describedby={error ? 'al-error' : undefined}
              />
              <button
                type="button"
                className="al-eye"
                aria-label={shown ? 'Hide password' : 'Show password'}
                aria-pressed={shown}
                aria-controls="al-password"
                onClick={() => setShown((s) => !s)}
              >
                <img src={eye} width={25} height={16} alt="" />
              </button>
            </div>
          </div>

          <label className="al-keep">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
            <span>Keep me signed in on this device</span>
          </label>

          {error && (
            <p id="al-error" role="alert" className="ad-error al-error">
              {error}
            </p>
          )}

          <button type="submit" className="al-submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </main>
    </div>
  )
}
