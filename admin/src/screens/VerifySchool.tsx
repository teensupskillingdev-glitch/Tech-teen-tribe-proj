import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  approveSchool,
  declineSchool,
  fetchSchoolDocumentUrl,
  fetchSchoolForVerification,
  markSchoolDocumentValid,
  requestSchoolChanges,
  type SchoolDocType,
  type SchoolDocument,
  type SchoolForVerification,
} from '../api'
import { AdminSubPage, Loadable } from '../components/AdminLayout'
import { docTypeLabel, fileKind, fileSize, phone, schoolStatus } from '../lib/format'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import docIcon from '../assets/doc.svg'
import clockIcon from '../assets/clock.svg'
import checkGreen from '../assets/check-green.svg'
import './Admin.css'

/** "Verify School" (iPhone 40, 41, 35 and MacBook 24–26). */
export function VerifySchool() {
  const { schoolId = '' } = useParams()
  const res = useApi(() => fetchSchoolForVerification(schoolId), [schoolId])
  const data = res.data
  const subtitle = data ? `${data.school.name} · ${schoolStatus[data.school.status].label}` : undefined

  return (
    <AdminSubPage title="Verify School" subtitle={subtitle} backTo={paths.schools}>
      <Loadable loading={res.loading && !data} error={res.error} retry={res.retry}>
        {data && <Verify key={data.school.id} data={data} reload={res.retry} />}
      </Loadable>
    </AdminSubPage>
  )
}

function Verify({ data, reload }: { data: SchoolForVerification; reload: () => void }) {
  const { school, contactPerson } = data
  const [docs, setDocs] = useState(data.documents)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const open = school.status === 'pending' || school.status === 'changes_requested'
  const allValid = docs.length > 0 && docs.every((d) => d.isValid)
  const missing = (Object.keys(docTypeLabel) as SchoolDocType[]).filter((t) => !docs.some((d) => d.docType === t))
  const approveBlock = missing.length
    ? `${missing.map((t) => docTypeLabel[t]).join(' and ')} ${missing.length === 1 ? 'is' : 'are'} missing. Ask the school for changes instead.`
    : !allValid
      ? 'Tick "Document is valid" on every document before approving.'
      : ''

  const toggle = async (d: SchoolDocument) => {
    const next = !d.isValid
    setDocs((list) => list.map((x) => (x.id === d.id ? { ...x, isValid: next } : x)))
    const r = await markSchoolDocumentValid(d.id, next)
    if (r.error) {
      setDocs((list) => list.map((x) => (x.id === d.id ? { ...x, isValid: !next } : x)))
      setError(r.error.message)
    }
  }

  const decide = async (action: 'approve' | 'changes' | 'decline') => {
    if (action !== 'approve' && !note.trim()) {
      setError(
        action === 'decline'
          ? 'Write the reason in the reviewer note: we email it to the school.'
          : 'Write what the school should change in the reviewer note.',
      )
      return
    }
    setError('')
    setBusy(true)
    const r =
      action === 'approve'
        ? await approveSchool(school.id, note.trim())
        : action === 'changes'
          ? await requestSchoolChanges(school.id, note.trim())
          : await declineSchool(school.id, note.trim())
    setBusy(false)
    if (r.error) setError(r.error.message)
    else reload()
  }

  return (
    <div className="vs">
      <section className="ad-card ad-card--grey vs-details" aria-labelledby="vs-details">
        <h2 id="vs-details" className="ad-section-title">
          School details
        </h2>
        <ReadOnly label="School name" value={school.name} />
        <ReadOnly label="School type" value={school.schoolType === 'private' ? 'Private' : 'Public'} />
        <ReadOnly label="Registration number" value={school.registrationNumber} />
        <ReadOnly label="Address" value={school.address} />
        <ReadOnly label="Contact person" value={contactPerson.role ? `${contactPerson.name} (${contactPerson.role})` : contactPerson.name} />
        <ReadOnly label="Email" value={school.email} />
        <ReadOnly label="Phone" value={phone(school.phone)} />
      </section>

      <div className="vs-side">
        <h2 className="ad-section-title">Documents</h2>
        {docs.length === 0 && <p className="ad-empty">The school hasn't uploaded any documents.</p>}
        <ul className="vs-docs">
          {docs.map((d) => (
            <DocumentCard key={d.id} doc={d} onToggle={() => toggle(d)} disabled={!open} />
          ))}
        </ul>

        <StatusBanner data={data} />

        {open ? (
          <>
            <div className="ad-field">
              <label className="ad-label" htmlFor="vs-note">
                Reviewer note
              </label>
              <textarea
                id="vs-note"
                className="ad-textarea vs-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Needed to request changes or decline. We email it to the school."
                aria-describedby={error ? 'vs-error' : undefined}
              />
            </div>
            {error && (
              <p id="vs-error" role="alert" className="ad-error">
                {error}
              </p>
            )}
            <div className="vs-actions">
              <button
                type="button"
                className="ad-btn ad-btn--primary ad-btn--block"
                disabled={busy}
                aria-disabled={approveBlock ? true : undefined}
                onClick={() => (approveBlock ? setError(approveBlock) : decide('approve'))}
              >
                Approve school
              </button>
              <button type="button" className="ad-btn ad-btn--outline ad-btn--block" disabled={busy} onClick={() => decide('changes')}>
                Request changes
              </button>
              <button type="button" className="ad-btn ad-btn--danger ad-btn--block" disabled={busy} onClick={() => decide('decline')}>
                Decline
              </button>
            </div>
          </>
        ) : (
          <>
            {school.reviewerNote && (
              <div className="ad-field">
                <p className="ad-label">Reviewer note</p>
                <p className="vs-note-read">{school.reviewerNote}</p>
              </div>
            )}
            <Link className="ad-btn ad-btn--soft vs-back" to={paths.schools}>
              Back to schools
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div className="ad-field">
      <p className="ad-label">{label}</p>
      <p className="vs-value">{value}</p>
    </div>
  )
}

function DocumentCard({ doc, onToggle, disabled }: { doc: SchoolDocument; onToggle: () => void; disabled: boolean }) {
  const [error, setError] = useState('')
  const id = `doc-${doc.id}`
  // Browsers show PDFs but not Word files, which would leave an empty tab.
  const viewable = fileKind(doc.fileName) === 'PDF'
  const action = viewable ? 'Open' : 'Download'

  const downloadDoc = async () => {
    setError('')
    const r = await fetchSchoolDocumentUrl(doc.id)
    if (r.error) return setError(r.error.message)
    const link = document.createElement('a')
    link.download = doc.fileName
    // Supabase sends the file as a download, under this name, when asked to.
    link.href = r.data.url.startsWith('http') ? `${r.data.url}&download=${encodeURIComponent(doc.fileName)}` : r.data.url
    link.click()
  }

  const openDoc = async () => {
    setError('')
    // Open the tab now, while the click still counts, then point it at the
    // signed URL: browsers block a window opened after an await.
    const tab = window.open('', '_blank')
    const r = await fetchSchoolDocumentUrl(doc.id)
    if (r.error) {
      tab?.close()
      setError(r.error.message)
      return
    }
    if (tab) {
      tab.opener = null
      tab.location.href = r.data.url
    }
    else window.location.href = r.data.url
  }

  return (
    <li className="ad-card ad-card--grey vs-doc">
      <div className="vs-doc__top">
        <span className="vs-doc__icon" aria-hidden="true">
          <img src={docIcon} width={22} height={22} alt="" />
        </span>
        <span className="vs-doc__text">
          <span className="vs-doc__name">{docTypeLabel[doc.docType]}</span>
          <span className="vs-doc__meta">
            {fileKind(doc.fileName)} · {fileSize(doc.size)}
          </span>
        </span>
        <button type="button" className="vs-doc__open" onClick={viewable ? openDoc : downloadDoc} aria-label={`${action} ${docTypeLabel[doc.docType]}`}>
          {action}
        </button>
      </div>
      <label className="vs-doc__valid" htmlFor={id}>
        <input id={id} type="checkbox" checked={doc.isValid} onChange={onToggle} disabled={disabled} />
        <span>Document is valid</span>
      </label>
      {error && (
        <p role="alert" className="ad-error">
          {error}
        </p>
      )}
    </li>
  )
}

function StatusBanner({ data }: { data: SchoolForVerification }) {
  const { school, contactPerson } = data
  const who = contactPerson.name || 'the contact person'
  switch (school.status) {
    case 'approved':
      return (
        <div className="ad-banner ad-banner--green" role="status">
          <img className="ad-banner__icon" src={checkGreen} width={16} height={16} alt="" />
          <p className="ad-banner__title">School approved</p>
          <p>
            {school.name} is now verified. We emailed {who} and the school can create projects.
          </p>
        </div>
      )
    case 'declined':
      return (
        <div className="ad-banner ad-banner--red" role="status">
          <span className="ad-banner__icon ad-banner__x" aria-hidden="true">
            ✕
          </span>
          <p className="ad-banner__title">School declined</p>
          <p>We emailed {who} with your reason. The school can fix the problem and submit again.</p>
        </div>
      )
    case 'changes_requested':
      return (
        <div className="ad-banner ad-banner--blue" role="status">
          <img className="ad-banner__icon" src={clockIcon} width={16} height={16} alt="" />
          <p className="ad-banner__title">Changes requested</p>
          <p>
            We emailed {who} your note. The school comes back to Pending when it uploads new documents.
          </p>
        </div>
      )
    default:
      return (
        <div className="ad-banner ad-banner--amber" role="status">
          <img className="ad-banner__icon" src={clockIcon} width={16} height={16} alt="" />
          <p className="ad-banner__title">School review pending</p>
          <p>Open each document and tick it when it checks out, then approve the school, ask for changes or decline.</p>
        </div>
      )
  }
}
