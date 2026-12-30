import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  fetchMySchoolProfile,
  fetchMyVerificationStatus,
  logout,
  uploadSchoolDocuments,
  type VerificationStatus,
} from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { missingDocsMessage } from '../../lib/schoolStatus'
import { SchoolAuthPage } from '../../components/SchoolLayout'
import { DocumentPicker, type PickedDocument } from './DocumentPicker'
import checkGreen from '../../assets/school/check-green.svg'
import graduationCap from '../../assets/school/graduation-cap-white.svg'
import shieldCheck from '../../assets/school/shield-check-blue.svg'
import clockAmber from '../../assets/school/clock-amber.svg'
import './School.css'

/** The reference has no push for approval, so the page asks again on a timer. */
const POLL_MS = 15_000

const copy: Record<Exclude<VerificationStatus, 'approved'>, { step: string; heading: string; card: string; body: string }> = {
  pending: {
    step: 'Awaiting admin Confirmation',
    heading: 'Please wait while the admin confirms your account',
    card: 'Awaiting confirmation',
    body: 'Your account is being reviewed by the admin.',
  },
  changes_requested: {
    step: 'Changes requested',
    heading: 'The admin needs a few changes before confirming your account',
    card: 'Changes requested',
    body: 'Read the admin’s note, then upload the documents they asked for.',
  },
  declined: {
    step: 'Not approved',
    heading: 'The admin could not confirm your account',
    card: 'Registration declined',
    body: 'Read the admin’s note below. Contact Alumni Fund support if you think this is a mistake.',
  },
}

/**
 * "Confirmation" (iPhone 27 / desktop). Shown after Register and whenever a
 * school that isn't approved yet signs in. The design's "Share update"
 * button becomes "Check again"; the page also checks every 15 seconds and
 * opens the dashboard once the admin approves.
 */
export function SchoolVerification() {
  const navigate = useNavigate()
  const location = useLocation()
  const documentsFailed = (location.state as { documentsFailed?: boolean } | null)?.documentsFailed ?? false
  const status = useApi(() => fetchMyVerificationStatus(), [])
  const profile = useApi(() => fetchMySchoolProfile(), [])
  const [documents, setDocuments] = useState<PickedDocument[]>([])
  const [uploadState, setUploadState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [uploadError, setUploadError] = useState('')
  /** The status on screen when the last upload finished. */
  const [uploadedAt, setUploadedAt] = useState<typeof status.data>(null)
  const [attempted, setAttempted] = useState(false)
  // Registration's upload failed: all three documents are needed again. Sent
  // back for changes: only the ones the admin asked for.
  const needAll = documentsFailed && status.data?.status === 'pending'
  const documentsError =
    documents.length === 0 ? 'Add at least one document.' : needAll ? missingDocsMessage(documents) : ''

  const current = status.data?.status
  const { retry } = status

  useEffect(() => {
    if (current === 'approved') navigate(paths.schoolDashboard, { replace: true })
  }, [current, navigate])

  useEffect(() => {
    if (current !== 'pending' && current !== 'changes_requested') return
    const t = setInterval(retry, POLL_MS)
    return () => clearInterval(t)
  }, [current, retry])

  const signOut = async () => {
    await logout()
    navigate(paths.schoolLogin, { replace: true })
  }

  const upload = async () => {
    setAttempted(true)
    if (documentsError) return
    setUploadState('busy')
    setUploadError('')
    const res = await uploadSchoolDocuments(documents.map(({ file, docType }) => ({ file, docType })))
    if (res.error) {
      setUploadState('idle')
      setUploadError(res.error.message)
      return
    }
    setUploadState('done')
    setUploadedAt(status.data)
    setDocuments([])
    setAttempted(false)
    // New documents put a school sent back for changes back to pending.
    status.retry()
  }

  if (!status.data) {
    return (
      <SchoolAuthPage title="Register as School" backTo={paths.home}>
        {status.error ? (
          <div role="alert" className="sc-state">
            We couldn’t load your status: {status.error.message}.{' '}
            <button type="button" onClick={status.retry}>
              Try again
            </button>
          </div>
        ) : (
          <p role="status" className="sc-state">
            Loading…
          </p>
        )}
      </SchoolAuthPage>
    )
  }

  if (status.data.status === 'approved') return null
  const text = copy[status.data.status]
  // If the admin asks again while this page is open, the upload box returns.
  const uploaded = uploadState === 'done' && (status.data === uploadedAt || status.data.status !== 'changes_requested')
  const needsDocuments = documentsFailed || status.data.status === 'changes_requested'

  return (
    <SchoolAuthPage title="Register as School" backTo={paths.home}>
      <div className="sv">
        <p className="sv-eyebrow">Confirmation</p>

        <ol className="sv-steps">
          <li className="sv-step">
            <span className="sv-step__icon sv-step__icon--done">
              <img src={checkGreen} width={18} height={18} alt="" />
            </span>
            <span>
              <span className="sv-step__title">Account created</span>
              <span className="sv-step__sub">Done</span>
            </span>
          </li>
          <li className="sv-step" aria-current="step">
            <span className="sv-step__icon sv-step__icon--now">
              <img src={graduationCap} width={18} height={18} alt="" />
            </span>
            <span>
              <span className="sv-step__title">School verification</span>
              <span className="sv-step__sub">{text.step}</span>
            </span>
          </li>
        </ol>

        <h2 className="sv-heading">{text.heading}</h2>

        <section className="sv-card" aria-live="polite">
          <h3 className="sv-card__title">{text.card}</h3>
          <p className="sv-card__body">{text.body}</p>
          {status.data.reviewerNote && status.data.status !== 'pending' && (
            <p className="sv-note">
              <strong>Admin’s note:</strong> {status.data.reviewerNote}
            </p>
          )}
          <dl className="sv-row">
            <dt>School name</dt>
            <dd>{profile.data?.name ?? '…'}</dd>
          </dl>
          {status.data.status !== 'declined' && (
            <button type="button" className="sv-button" onClick={status.retry} disabled={status.loading}>
              {status.loading ? 'Checking…' : 'Check again'}
            </button>
          )}
          <p className="sv-secure">
            <img src={shieldCheck} width={16} height={16} alt="" />
            Secure registration · Verifying school
          </p>
        </section>

        {needsDocuments && !uploaded && (
          <section className="sv-docs">
            {documentsFailed && status.data.status === 'pending' && (
              <p className="sc-alert" role="alert">
                Your account was created, but your documents didn’t upload. Add them again so the admin can review your school.
              </p>
            )}
            <DocumentPicker
              documents={documents}
              onChange={setDocuments}
              error={attempted && documentsError ? documentsError : undefined}
              errorId="sv-docs-error"
            />
            {uploadError && (
              <p className="sc-alert" role="alert">
                {uploadError}
              </p>
            )}
            <button type="button" className="sc-btn" onClick={upload} disabled={uploadState === 'busy'}>
              {uploadState === 'busy' ? 'Uploading…' : 'Upload documents'}
            </button>
          </section>
        )}
        {uploaded && (
          <p className="sc-success" role="status">
            Documents uploaded. Your school is back in the admin’s queue for review.
          </p>
        )}

        {status.data.status === 'pending' && (
          <p className="sv-wait">
            <img src={clockAmber} width={18} height={18} alt="" />
            Keep this page open: it opens your dashboard as soon as the admin confirms your school.
          </p>
        )}

        <div className="sv-status">
          <p className="sv-status__title">Status note</p>
          <p>
            You can close this page and log in later. Until the admin confirms your school, you can’t create projects
            or see donations.
          </p>
        </div>

        <button type="button" className="sv-signout" onClick={signOut}>
          Sign out
        </button>
      </div>
    </SchoolAuthPage>
  )
}
