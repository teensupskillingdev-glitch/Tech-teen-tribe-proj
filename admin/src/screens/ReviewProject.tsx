import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  approveAndPublishProject,
  declineProject,
  fetchProjectForReview,
  requestProjectEdits,
  saveProjectReviewChecklist,
  type ProjectForReview,
  type ReviewCheckKey,
  type ReviewChecks,
} from '../api'
import { AdminSubPage, Loadable } from '../components/AdminLayout'
import { date, naira, projectStatus, schoolStatus } from '../lib/format'
import { useApi } from '../lib/useApi'
import { Markdown } from '../lib/markdown'
import { paths } from '../paths'
import checkGreen from '../assets/check-green.svg'
import './Admin.css'

const ALL_CHECKS: ReviewCheckKey[] = [
  'costsReasonable',
  'totalMatchesTarget',
  'pitchClear',
  'mediaQuality',
  'noMisleadingClaims',
  'completionDateRealistic',
  'schoolInGoodStanding',
]

/** "Review Project" (iPhone 37, MacBook 28). */
export function ReviewProject() {
  const { projectId = '' } = useParams()
  const res = useApi(() => fetchProjectForReview(projectId), [projectId])
  const data = res.data
  const subtitle = data ? `${data.project.title} · ${data.school.name}` : undefined

  return (
    <AdminSubPage title="Review Project" subtitle={subtitle} backTo={paths.projects}>
      <Loadable loading={res.loading && !data} error={res.error} retry={res.retry}>
        {data && <Review key={data.project.id} data={data} reload={res.retry} />}
      </Loadable>
    </AdminSubPage>
  )
}

function Review({ data, reload }: { data: ProjectForReview; reload: () => void }) {
  const { project, budgetItems, budgetTotal, media, school } = data
  const [checks, setChecks] = useState<ReviewChecks>(data.checklist.checks)
  const [note, setNote] = useState(data.checklist.note ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saveError, setSaveError] = useState('')
  const open = project.status === 'pending_review'
  const allPass = ALL_CHECKS.every((k) => checks[k])
  const matches = budgetTotal === project.targetAmount

  const persist = async (next: ReviewChecks, nextNote: string) => {
    const r = await saveProjectReviewChecklist(project.id, next, nextNote)
    setSaveError(r.error ? `Couldn't save the checklist: ${r.error.message}` : '')
    return !r.error
  }

  const toggle = (key: ReviewCheckKey) => {
    const next = { ...checks, [key]: !checks[key] }
    setChecks(next)
    void persist(next, note)
  }

  const decide = async (action: 'approve' | 'edits' | 'decline') => {
    if (action === 'approve' && !allPass) {
      setError('Every check must pass before the project can go live.')
      return
    }
    if (action !== 'approve' && !note.trim()) {
      setError(
        action === 'decline'
          ? 'Write the reason in the reviewer note: the school sees it.'
          : 'Write what the school should change in the reviewer note.',
      )
      return
    }
    setError('')
    setBusy(true)
    if (!(await persist(checks, note.trim()))) {
      setBusy(false)
      return
    }
    const r =
      action === 'approve'
        ? await approveAndPublishProject(project.id, note.trim())
        : action === 'edits'
          ? await requestProjectEdits(project.id, note.trim())
          : await declineProject(project.id, note.trim())
    setBusy(false)
    if (r.error) setError(r.error.message)
    else reload()
  }

  const pass = (key: ReviewCheckKey, label: string, detail?: string) => (
    <PassRow key={key} label={label} detail={detail} on={!!checks[key]} onToggle={() => toggle(key)} disabled={!open} />
  )

  return (
    <div className="rp">
      <section className="ad-card rp-budget" aria-labelledby="rp-budget">
        <h2 id="rp-budget" className="rp-title">
          Budget legitimacy
        </h2>
        <table className="rp-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Qty</th>
              <th scope="col">Cost</th>
            </tr>
          </thead>
          <tbody>
            {budgetItems.length === 0 ? (
              <tr>
                <td colSpan={3} className="rp-table__empty">
                  No budget lines yet
                </td>
              </tr>
            ) : (
              budgetItems.map((b) => (
                <tr key={b.id}>
                  <td>{b.item}</td>
                  <td>{b.quantity.toLocaleString('en-NG')}</td>
                  <td>{naira(b.quantity * b.unitCost)}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2}>
                Total
              </th>
              <td>{naira(budgetTotal)}</td>
            </tr>
          </tfoot>
        </table>
        <p className={`rp-target${matches ? '' : ' rp-target--off'}`}>
          Target {naira(project.targetAmount)}
          {matches ? ' · matches the budget' : ` · ${naira(Math.abs(project.targetAmount - budgetTotal))} ${project.targetAmount > budgetTotal ? 'more than' : 'less than'} the budget`}
        </p>
        {pass('costsReasonable', 'Costs look reasonable')}
        {pass('totalMatchesTarget', 'Total matches target')}
      </section>

      <section className="ad-card rp-story" aria-labelledby="rp-story">
        <h2 id="rp-story" className="rp-title">
          The story
        </h2>
        <p className="rp-meta">
          {project.category}
          {project.submittedAt ? ` · Submitted ${date(project.submittedAt)}` : ''}
        </p>
        <Markdown text={project.pitch} className="rp-pitch" />
        {pass('pitchClear', 'Pitch is clear and specific')}
      </section>

      <section className="ad-card rp-media" aria-labelledby="rp-media">
        <h2 id="rp-media" className="rp-title">
          Media quality
        </h2>
        <div className="rp-thumbs">
          {media.length === 0 && <p className="ad-hint">No photos or videos.</p>}
          {media.map((m, i) => (
            <a key={m.id} className="rp-thumb" href={m.url} target="_blank" rel="noreferrer" aria-label={`Open ${m.type} ${i + 1} in a new tab`}>
              {m.type === 'video' ? <video src={m.url} muted preload="metadata" /> : <img src={m.url} alt="" />}
            </a>
          ))}
        </div>
        {pass('mediaQuality', 'Photos clear and relevant')}
      </section>

      <div className="rp-side">
        <section className="ad-card rp-guidelines" aria-labelledby="rp-guidelines">
          <h2 id="rp-guidelines" className="rp-title">
            Guidelines compliance
          </h2>
          {pass('noMisleadingClaims', 'No misleading claims')}
          {pass(
            'completionDateRealistic',
            'Completion date realistic',
            project.targetCompletionDate ? `Target ${date(project.targetCompletionDate)}` : 'No date given',
          )}
          {pass('schoolInGoodStanding', 'School is verified and in good standing', `${school.name}: ${schoolStatus[school.status].label}`)}
        </section>

        {saveError && (
          <p role="alert" className="ad-error">
            {saveError}
          </p>
        )}

        <ProjectBanner data={data} />

        {open ? (
          <>
            <div className="ad-field">
              <label className="ad-label rp-label" htmlFor="rp-note">
                Reviewer note
              </label>
              <textarea
                id="rp-note"
                className="ad-textarea"
                placeholder="Add a note for the school…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onBlur={() => void persist(checks, note.trim())}
                aria-describedby={error ? 'rp-error' : undefined}
              />
            </div>
            {error && (
              <p id="rp-error" role="alert" className="ad-error">
                {error}
              </p>
            )}
            <button
              type="button"
              className="ad-btn ad-btn--primary ad-btn--block rp-approve"
              disabled={busy}
              aria-disabled={!allPass || undefined}
              onClick={() => decide('approve')}
            >
              Approve &amp; Publish
            </button>
            <div className="rp-pair">
              <button type="button" className="ad-btn ad-btn--outline" disabled={busy} onClick={() => decide('edits')}>
                Request Edits
              </button>
              <button type="button" className="ad-btn ad-btn--danger" disabled={busy} onClick={() => decide('decline')}>
                Decline
              </button>
            </div>
          </>
        ) : (
          <>
            {data.checklist.note && (
              <div className="ad-field">
                <p className="ad-label">Reviewer note</p>
                <p className="vs-note-read">{data.checklist.note}</p>
              </div>
            )}
            <Link className="ad-btn ad-btn--soft vs-back" to={paths.projects}>
              Back to projects
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

function PassRow({
  label,
  detail,
  on,
  onToggle,
  disabled,
}: {
  label: string
  detail?: string
  on: boolean
  onToggle: () => void
  disabled: boolean
}) {
  return (
    <div className="rp-check">
      <span className="rp-check__text">
        <span>{label}</span>
        {detail && <span className="rp-check__detail">{detail}</span>}
      </span>
      <button
        type="button"
        className="rp-pass"
        aria-pressed={on}
        aria-label={`${label}: pass`}
        onClick={onToggle}
        disabled={disabled}
      >
        <span className="rp-pass__box" aria-hidden="true" />
        Pass
      </button>
    </div>
  )
}

function ProjectBanner({ data }: { data: ProjectForReview }) {
  const { status } = data.project
  if (status === 'pending_review') return null
  if (status === 'active' || status === 'completed') {
    return (
      <div className="ad-banner ad-banner--green" role="status">
        <img className="ad-banner__icon" src={checkGreen} width={16} height={16} alt="" />
        <p className="ad-banner__title">Project published</p>
        <p>{data.project.title} is live and alumni can now give to it.</p>
      </div>
    )
  }
  if (status === 'declined') {
    return (
      <div className="ad-banner ad-banner--red" role="status">
        <span className="ad-banner__icon ad-banner__x" aria-hidden="true">
          ✕
        </span>
        <p className="ad-banner__title">Project declined</p>
        <p>{data.school.name} sees your reason on the project.</p>
      </div>
    )
  }
  return (
    <div className="ad-banner ad-banner--blue" role="status">
      <p className="ad-banner__title">{projectStatus[status].label}</p>
      <p>The project went back to {data.school.name} with your note. It returns here when they submit it again.</p>
    </div>
  )
}
