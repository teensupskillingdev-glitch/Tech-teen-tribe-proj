import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { fetchCurrentUser, loginAdmin } from '../api'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import eye from '../assets/eye.svg'
import './Admin.css'

/**
 * "Admin sign in" (iPhone 42, Desktop splash). loginAdmin signs in with
 * Supabase Auth, checks the role is admin and honours "Keep me signed in".
 */
export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const afterSignIn = from && from !== paths.login ? from : paths.overview
  const me = useApi(() => fetchCurrentUser(), [])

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
    setBusy(false)
    if (res.error) {
      setError(res.error.message)
      return
    }
    navigate(afterSignIn, { replace: true })
  }

  // Already signed in as an admin: straight to the screens.
  if (me.data?.role === 'admin' && !busy) return <Navigate to={afterSignIn} replace />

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
