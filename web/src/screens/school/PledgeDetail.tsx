import { useId, useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import {
  downloadMyPledgeReceiptPdf,
  fetchPledgeDetail,
  markContributionAsCancelled,
  markContributionAsReceived,
  sendEmailToDonor,
  type DeliveryStatus,
  type PledgeDetail as Detail,
} from '../../api'
import { useApi } from '../../lib/useApi'
import { naira } from '../../lib/format'
import { contributionLabel, dateTime } from '../../lib/schoolStatus'
import { SchoolPledgePage } from '../../components/SchoolLayout'
import { useSchoolArea } from '../../lib/schoolArea'
import lockBlue from '../../assets/school/lock-blue.svg'
import './School.css'

const delivery: Record<DeliveryStatus, string> = {
  sent: 'Sent',
  delivered: 'Delivered to giver’s email',
  opened: 'Opened by the giver',
  bounced: 'Couldn’t be delivered',
  failed: 'Failed to send',
}

const ANONYMOUS = 'Anonymous Supporter'

const todayIso = () => new Date().toISOString().slice(0, 10)

/** "Inbox pledge detail": the receipt, emails to the giver, and pledge actions. */
export function PledgeDetail() {
  const { contributionId = '' } = useParams()
  const detail = useApi(() => fetchPledgeDetail(contributionId), [contributionId])

  if (!detail.data) {
    return (
      <SchoolPledgePage title="Pledge">
        {detail.error ? (
          <p role="alert" className="sc-state">
            We couldn’t load this pledge: {detail.error.message}.{' '}
            <button type="button" onClick={detail.retry}>
              Try again
            </button>
          </p>
        ) : (
          <p role="status" className="sc-state">
            Loading pledge…
          </p>
        )}
      </SchoolPledgePage>
    )
  }

  return <PledgeView contributionId={contributionId} detail={detail.data} reload={detail.retry} />
}

function PledgeView({ contributionId, detail, reload }: { contributionId: string; detail: Detail; reload: () => void }) {
  const { refreshToEmail } = useSchoolArea()
  const r = detail.receipt
  const status = r.status
  const [panel, setPanel] = useState<'received' | 'cancel' | null>(null)
  const [pdfBusy, setPdfBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const downloadPdf = async () => {
    setPdfBusy(true)
    setError('')
    const res = await downloadMyPledgeReceiptPdf(contributionId)
    setPdfBusy(false)
    if (res.error) {
      setError(res.error.message)
      return
    }
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = url
    a.download = `alumni-fund-receipt-${r.reference}.pdf`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const done = (text: string) => {
    setPanel(null)
    setMessage(text)
    reload()
    refreshToEmail()
  }

  return (
    <SchoolPledgePage title={r.donorDisplayName} subtitle={[r.reference, status && contributionLabel[status]].filter(Boolean).join(' · ')}>
      <div className="pl-actions">
        <button type="button" className="sc-btn sc-btn--outline" onClick={downloadPdf} disabled={pdfBusy}>
          {pdfBusy ? 'Preparing…' : 'Receipt PDF'}
        </button>
        {status === 'pledged' && (
          <button
            type="button"
            className="sc-btn sc-btn--green"
            aria-expanded={panel === 'received'}
            onClick={() => setPanel(panel === 'received' ? null : 'received')}
          >
            Mark as received
          </button>
        )}
      </div>

      {panel === 'received' && <ReceivedForm contributionId={contributionId} amount={r.amount} onDone={done} onCancel={() => setPanel(null)} />}
      {panel === 'cancel' && <CancelForm contributionId={contributionId} onDone={done} onCancel={() => setPanel(null)} />}
      {message && (
        <p className="sc-success" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="sc-alert" role="alert">
          {error}
        </p>
      )}

      <section className="pl-receipt" aria-labelledby="pl-receipt-title">
        <div className="pl-receipt__head">
          <h2 id="pl-receipt-title" className="pl-receipt__title">
            {status === 'pledged' ? 'New pledge' : status ? contributionLabel[status] : 'Pledge'} · Receipt
          </h2>
          <span className="pl-receipt__date">{dateTime(r.createdAt)}</span>
        </div>
        <dl className="pl-receipt__rows">
          <dt>Amount</dt>
          <dd className="is-strong">{naira(r.amount)}</dd>
          <dt>Project</dt>
          <dd>{r.projectTitle}</dd>
          <dt>Visible as</dt>
          <dd>{r.donorDisplayName}</dd>
          <dt>Reference</dt>
          <dd>{r.reference}</dd>
          {r.dedication && (
            <>
              <dt>Dedication</dt>
              <dd>{r.dedication}</dd>
            </>
          )}
        </dl>
        {r.donorDisplayName === ANONYMOUS && (
          <p className="pl-receipt__hidden">
            <img src={lockBlue} width={16} height={16} alt="" />
            Their name is hidden. Your emails go to the address this giver used when donating.
          </p>
        )}
      </section>

      <section className="pl-emails" aria-labelledby="pl-emails-title">
        <h2 id="pl-emails-title" className="pl-section-title">
          Emails sent to this giver
        </h2>
        {detail.emails.length === 0 ? (
          <p className="sc-hint">
            {status === 'pledged' ? 'None yet. Email your bank details so the giver can complete the pledge.' : 'None yet.'}
          </p>
        ) : (
          <ul className="pl-emails__list">
            {detail.emails.map((e) => (
              <li key={e.id} className="pl-email">
                <p className="pl-email__subject">Email sent · {e.subject}</p>
                <p className="pl-email__body">{e.body}</p>
                <p className={`pl-email__meta${e.deliveryStatus === 'bounced' || e.deliveryStatus === 'failed' ? ' is-bad' : ''}`}>
                  {dateTime(e.sentAt)} · {delivery[e.deliveryStatus]}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {status !== 'cancelled' && <NewEmail contributionId={contributionId} reference={r.reference} onSent={() => done('Email sent.')} />}

      {status === 'pledged' && panel !== 'cancel' && (
        <button type="button" className="sc-btn sc-btn--danger pl-cancel" onClick={() => setPanel('cancel')}>
          Cancel pledge
        </button>
      )}
    </SchoolPledgePage>
  )
}

function NewEmail({ contributionId, reference, onSent }: { contributionId: string; reference: string; onSent: () => void }) {
  const ids = useId()
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    if (!subject.trim() || !body.trim()) {
      document.getElementById(!subject.trim() ? `${ids}-subject` : `${ids}-body`)?.focus()
      return
    }
    setBusy(true)
    setError('')
    const res = await sendEmailToDonor(contributionId, { subject: subject.trim(), body: body.trim() })
    setBusy(false)
    if (res.error) {
      setError(res.error.message)
      return
    }
    setSubject('')
    setBody('')
    setAttempted(false)
    onSent()
  }

  return (
    <form className="pl-new" onSubmit={submit} noValidate aria-labelledby={`${ids}-title`}>
      <h2 id={`${ids}-title`} className="pl-section-title">
        New email to giver
      </h2>
      <label className="visually-hidden" htmlFor={`${ids}-subject`}>
        Subject
      </label>
      <input
        id={`${ids}-subject`}
        className="sc-input pl-input"
        placeholder="Subject: Payment details for your pledge"
        maxLength={150}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        aria-invalid={(attempted && !subject.trim()) || undefined}
      />
      <label className="visually-hidden" htmlFor={`${ids}-body`}>
        Message
      </label>
      <textarea
        id={`${ids}-body`}
        className="sc-input pl-input pl-body"
        rows={4}
        placeholder={`Write your email… e.g. Please pay to [bank] [account number] with ${reference} as the reference.`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        aria-invalid={(attempted && !body.trim()) || undefined}
      />
      {attempted && (!subject.trim() || !body.trim()) && <p className="sc-error">Add a subject and a message.</p>}
      {error && (
        <p className="sc-alert" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="sc-btn sc-btn--green pl-send" disabled={busy}>
        {busy ? 'Sending…' : 'Send email'}
      </button>
      <p className="pl-footnote">Sent by email from Alumni Fund. Givers can’t reply in the app.</p>
    </form>
  )
}

function ReceivedForm({
  contributionId,
  amount,
  onDone,
  onCancel,
}: {
  contributionId: string
  amount: number
  onDone: (message: string) => void
  onCancel: () => void
}) {
  const ids = useId()
  const [date, setDate] = useState(todayIso())
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!date) {
      setError('Choose the date the money arrived.')
      return
    }
    if (!note.trim()) {
      setError('Add a note: how the money arrived, e.g. bank transfer.')
      return
    }
    setBusy(true)
    setError('')
    const res = await markContributionAsReceived(contributionId, {
      receivedAt: new Date(`${date}T12:00:00`).toISOString(),
      note: note.trim(),
    })
    setBusy(false)
    if (res.error) setError(res.error.message)
    else onDone(`Marked as received. ${naira(amount)} now counts toward the project’s total.`)
  }

  return (
    <form className="pl-panel" onSubmit={submit} noValidate>
      <p className="pl-panel__lead">Confirm that {naira(amount)} arrived in your school’s account.</p>
      <div className="sc-field">
        <label className="sc-label" htmlFor={`${ids}-date`}>
          Date received
        </label>
        <input id={`${ids}-date`} className="sc-input" type="date" max={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="sc-field">
        <label className="sc-label" htmlFor={`${ids}-note`}>
          Note
        </label>
        <input id={`${ids}-note`} className="sc-input" placeholder="e.g. Bank transfer, Access Bank" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      {error && (
        <p className="sc-alert" role="alert">
          {error}
        </p>
      )}
      <div className="pl-panel__buttons">
        <button type="button" className="sc-btn sc-btn--outline" onClick={onCancel}>
          Not yet
        </button>
        <button type="submit" className="sc-btn sc-btn--green" disabled={busy}>
          {busy ? 'Saving…' : 'Confirm received'}
        </button>
      </div>
    </form>
  )
}

function CancelForm({ contributionId, onDone, onCancel }: { contributionId: string; onDone: (m: string) => void; onCancel: () => void }) {
  const ids = useId()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!reason.trim()) {
      setError('Say why the pledge is being cancelled.')
      return
    }
    setBusy(true)
    setError('')
    const res = await markContributionAsCancelled(contributionId, reason.trim())
    setBusy(false)
    if (res.error) setError(res.error.message)
    else onDone('Pledge cancelled.')
  }

  return (
    <form className="pl-panel pl-panel--danger" onSubmit={submit} noValidate>
      <p className="pl-panel__lead">Cancel this pledge if the giver didn’t follow through or withdrew it.</p>
      <div className="sc-field">
        <label className="sc-label" htmlFor={`${ids}-reason`}>
          Reason
        </label>
        <input
          id={`${ids}-reason`}
          className="sc-input"
          placeholder="e.g. The giver withdrew the pledge"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          aria-invalid={(!!error && !reason.trim()) || undefined}
        />
      </div>
      {error && (
        <p className="sc-alert" role="alert">
          {error}
        </p>
      )}
      <div className="pl-panel__buttons">
        <button type="button" className="sc-btn sc-btn--outline" onClick={onCancel}>
          Keep pledge
        </button>
        <button type="submit" className="sc-btn sc-btn--danger" disabled={busy}>
          {busy ? 'Cancelling…' : 'Cancel pledge'}
        </button>
      </div>
    </form>
  )
}
