import { useRef, useState, type FormEvent } from 'react'
import {
  MOCK_MFA_CODE,
  isMockAuth,
  startMfaEnrollment,
  verifyMfaCode,
  type MfaEnrollment,
  type MfaStep,
} from '../api'
import './Admin.css'

type Props = {
  step: Exclude<MfaStep, { kind: 'done' }>
  /** the session has passed the second step */
  onDone: () => void
  /** "Use a different account": signs out and goes back to the password form */
  onCancel: () => void
}

/**
 * The second step of admin sign-in, shown after the password:
 * - "verify": the admin has an authenticator app; ask for its 6-digit code.
 * - "enroll": first sign-in; set up an app with a QR code, then its code.
 */
export function TwoStepSignIn({ step, onDone, onCancel }: Props) {
  const [enrollment, setEnrollment] = useState<MfaEnrollment | null>(null)
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState('')

  const start = async () => {
    setStartError('')
    setStarting(true)
    const res = await startMfaEnrollment()
    setStarting(false)
    if (res.error) setStartError(res.error.message)
    else setEnrollment(res.data)
  }

  const factorId = step.kind === 'verify' ? step.factorId : enrollment?.factorId

  return (
    <div className="al-page">
      <main className="al-card">
        <div className="al-intro">
          <p className="al-eyebrow">Two-step sign in</p>
          <h1 className="al-title">
            {step.kind === 'verify' ? 'Enter your code.' : 'Set up your authenticator app.'}
          </h1>
          <p className="al-sub">
            {step.kind === 'verify'
              ? 'Open your authenticator app and enter the 6-digit code for Alumnifund Admin.'
              : 'Admin accounts need a code from your phone as well as your password.'}
          </p>
        </div>

        {step.kind === 'enroll' && !enrollment && (
          <div className="al-form">
            <ol className="al-steps">
              <li>Install an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator or Authy.</li>
              <li>Press the button below to show a QR code, and scan it with the app.</li>
              <li>Enter the 6-digit code the app shows.</li>
            </ol>
            {startError && (
              <p role="alert" className="ad-error al-error">
                {startError}
              </p>
            )}
            <button type="button" className="al-submit" onClick={start} disabled={starting}>
              {starting ? 'Getting the QR code…' : 'Show QR code'}
            </button>
          </div>
        )}

        {step.kind === 'enroll' && enrollment && (
          <div className="al-qr-block">
            <img className="al-qr" src={enrollment.qrCode} width={180} height={180} alt="QR code to scan with your authenticator app" />
            <div className="al-secret">
              <p className="al-label">Can't scan it? Enter this key in the app instead:</p>
              <code className="al-secret-key">{enrollment.secret.match(/.{1,4}/g)?.join(' ')}</code>
            </div>
          </div>
        )}

        {factorId && (
          <CodeForm
            factorId={factorId}
            submitLabel={step.kind === 'verify' ? 'Verify' : 'Finish setup'}
            onDone={onDone}
          />
        )}

        <button type="button" className="al-link" onClick={onCancel}>
          Use a different account
        </button>
      </main>
    </div>
  )
}

function CodeForm({ factorId, submitLabel, onDone }: { factorId: string; submitLabel: string; onDone: () => void }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (code.length !== 6) {
      setError('Enter the 6-digit code from your app.')
      return
    }
    setError('')
    setBusy(true)
    const res = await verifyMfaCode(factorId, code)
    setBusy(false)
    if (res.error) {
      setError(res.error.message)
      setCode('')
      input.current?.focus()
      return
    }
    onDone()
  }

  return (
    <form className="al-form" onSubmit={submit} noValidate>
      <div className="al-field">
        <label className="al-label" htmlFor="al-code">
          6-digit code
        </label>
        <input
          ref={input}
          id="al-code"
          className="al-input al-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? 'al-code-error' : isMockAuth ? 'al-code-hint' : undefined}
        />
        {isMockAuth && (
          <p id="al-code-hint" className="al-hint">
            Test mode: the code is {MOCK_MFA_CODE}.
          </p>
        )}
      </div>

      {error && (
        <p id="al-code-error" role="alert" className="ad-error al-error">
          {error}
        </p>
      )}

      <button type="submit" className="al-submit" disabled={busy}>
        {busy ? 'Checking…' : submitLabel}
      </button>
    </form>
  )
}
