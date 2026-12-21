import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { downloadContributionReceiptPdf, fetchContributionReceipt, fetchProjectBySlug, type ContributionReceipt } from '../api'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { naira } from '../lib/format'
import { projectUrl, schoolOf } from '../lib/project'
import { FlowError, FlowPage } from '../components/FlowPage'
import { ActionBox, ShareCard, ShareChannels } from '../components/Share'
import { ReceiptNote } from './ContributionConfirmed'
import { isAnonymousReceipt } from '../lib/receipt'
import './Contribution.css'

/** "Share your receipt." (/p/:slug/contribute/:reference/share) */
export function ShareReceipt() {
  const { slug = '', reference = '' } = useParams()
  const receipt = useApi(() => fetchContributionReceipt(reference), [reference])
  const r = receipt.data

  return (
    <FlowPage barTitle="Share" heading="Share" backTo={paths.contributionConfirmed(slug, reference)}>
      {receipt.loading && !r && <p className="cf-state">Loading your receipt…</p>}
      {receipt.error && <FlowError error={receipt.error} onRetry={receipt.retry} />}
      {r && <ShareReceiptBody slug={slug} receipt={r} />}
    </FlowPage>
  )
}

function ShareReceiptBody({ slug, receipt: r }: { slug: string; receipt: ContributionReceipt }) {
  // The project gives the id for counting shares; the page works without it.
  const project = useApi(() => fetchProjectBySlug(slug), [slug])
  const anonymous = isAnonymousReceipt(r)
  const fileName = `Receipt_${r.reference}.pdf`
  const url = projectUrl(paths.project(slug))
  const schoolName = project.data ? schoolOf(project.data.school).name : r.schoolName
  const shortTitle = project.data?.title ?? r.projectTitle

  const [saving, setSaving] = useState(false)
  const [saveNote, setSaveNote] = useState<{ text: string; failed: boolean } | null>(null)
  const save = async () => {
    setSaving(true)
    setSaveNote(null)
    const { data, error } = await downloadContributionReceiptPdf(r.reference)
    setSaving(false)
    if (error) {
      setSaveNote({ text: `${error.message}. The receipt couldn’t be saved; please try again.`, failed: true })
      return
    }
    const href = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = href
    a.download = fileName
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(href), 10_000)
    setSaveNote({ text: 'Receipt saved to your downloads.', failed: false })
  }

  return (
    <div className="cf-panel cf-share cf-share--receipt">
      <header className="cf-share__intro">
        <p className="cf-eyebrow cf-eyebrow--small">Pledge received · Share receipt</p>
        <h2 className="cf-share__title">Share your receipt.</h2>
        <p className="cf-share__lead">
          Send proof of your {naira(r.amount)} contribution.{anonymous ? ' Your name stays hidden.' : ''}
        </p>
        <p className="cf-share__thanks">Thank you for your support!</p>
      </header>

      <div className="cf-share__card">
        <ShareCard title={`${naira(r.amount)} contribution confirmed`}>
          <p className="share-card__sub">
            {shortTitle} · {schoolName}
          </p>
          <span className="share-card__divider" aria-hidden="true" />
          <p className="share-card__ref">
            {r.visibleAs} · {r.reference}
          </p>
        </ShareCard>
      </div>

      <div className="cf-share__channels">
        <ShareChannels
          projectId={project.data?.id}
          url={url}
          text={`I just pledged ${naira(r.amount)} to “${r.projectTitle}” at ${r.schoolName} on Alumnifund. Join me:`}
        />
      </div>

      <div className="cf-share__box">
        <ActionBox
          title="Or save the receipt"
          value={fileName}
          action={saving ? 'Saving…' : 'Save'}
          busy={saving}
          onAction={save}
          note={saveNote && <span className={saveNote.failed ? 'cf-error' : undefined}>{saveNote.text}</span>}
        />
      </div>

      <div className="cf-share__note">
        <ReceiptNote receipt={r} />
      </div>

      <Link className="cf-btn cf-btn--green cf-share__done" to={paths.project(slug)}>
        Done
      </Link>
    </div>
  )
}
