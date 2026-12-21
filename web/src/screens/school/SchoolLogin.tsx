import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { fetchCurrentUser, fetchMyVerificationStatus, loginSchool } from '../../api'
import { useApi } from '../../lib/useApi'
import { paths } from '../../paths'
import { useAfterSignIn, useLeaveSchool } from '../../lib/schoolArea'
import { PasswordInput } from './PasswordInput'
import chevronLeftDark from '../../assets/school/chevron-left-dark.svg'
import './School.css'

/**
 * "Log In as school" (iPhone 71). The reference asks for three things: the
 * school name, one of email / phone / username, and the password. The design
 * has no identifier field, so one is added between the two it shows.
 */
export function SchoolLogin() {
  const navigate = useNavigate()
  const goBack = useLeaveSchool(paths.home)
  const afterSignIn = useAfterSignIn()
  const [schoolName, setSchoolName] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Already signed in (say, from "Log in as School" on the home page): skip the form.
  const me = useApi(() => fetchCurrentUser(), [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!schoolName.trim() || !identifier.trim() || !password) {
      setError('Enter your school name, your email, phone number or username, and your password.')
      return
    }
    setError('')
    setBusy(true)
    const res = await loginSchool({ schoolName: schoolName.trim(), identifier: identifier.trim(), password })
    if (res.error) {
      setBusy(false)
      // The API gives one message for every failure ("Wrong login details").
      setError(res.error.message)
      return
    }
    const status = await fetchMyVerificationStatus()
    setBusy(false)
    navigate(status.data && status.data.status !== 'approved' ? paths.schoolVerification : afterSignIn, { replace: true })
  }

  if (me.data?.role === 'school' && !busy) return <Navigate to={afterSignIn} replace />

  return (
    <div className="sl-page">
      <div className="sl-inner">
        <div className="sl-top">
          <button type="button" className="sl-back" onClick={goBack}>
            <img src={chevronLeftDark} width={22} height={22} alt="" />
            Back
          </button>
          <h1 className="sl-title">Log In</h1>
        </div>

        <form className="sl-form" onSubmit={submit} noValidate>
          <div className="sl-fields">
            <div className="sl-field">
              <label className="sl-label" htmlFor="sl-school">
                School name
              </label>
              <input
                id="sl-school"
                className="sl-input"
                placeholder="School name"
                autoComplete="organization"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              />
            </div>
            <div className="sl-field">
              <label className="sl-label" htmlFor="sl-identifier">
                Email, phone number or username
              </label>
              <input
                id="sl-identifier"
                className="sl-input"
                placeholder="e.g. principal@school.ng"
                autoComplete="username"
                autoCapitalize="none"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
            <div className="sl-field">
              <label className="sl-label" htmlFor="sl-password">
                Password
              </label>
              <PasswordInput
                id="sl-password"
                className="sl-input"
                placeholder="At least 8 characters"
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
              />
            </div>
            {error && (
              <p className="sc-alert" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="sl-actions">
            <button type="submit" className="sl-submit" disabled={busy}>
              {busy ? 'Logging in…' : 'Log In'}
            </button>
            <p className="sl-switch">
              Not sure you have an account? <Link to={paths.schoolRegister}>Register</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
