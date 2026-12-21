import { useId, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { createProjectUpdate, fetchMyProjects, uploadProjectUpdateMedia, type QuickStatus, type UploadedMedia } from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { canPostUpdate, quickStatuses } from '../../lib/schoolStatus'
import { Dropdown } from '../../components/Dropdown'
import { SchoolSubPage } from '../../components/SchoolLayout'
import './School.css'

/** "Post Progress Update" (iPhone 31 for a project not live yet, 70 otherwise). */
export function PostUpdate() {
  const navigate = useNavigate()
  const ids = useId()
  const [params, setParams] = useSearchParams()
  const projectId = params.get('project')
  const projects = useApi(() => fetchMyProjects(), [])
  const [quickStatus, setQuickStatus] = useState<QuickStatus | null>(null)
  const [note, setNote] = useState('')
  // Uploaded proof belongs to one project: switching project starts again.
  const [uploads, setUploads] = useState<{ projectId: string | null; items: UploadedMedia[] }>({ projectId: null, items: [] })
  const media = uploads.projectId === projectId ? uploads.items : []
  const setMedia = (update: (items: UploadedMedia[]) => UploadedMedia[]) => setUploads({ projectId, items: update(media) })
  const [uploading, setUploading] = useState(false)
  const [notify, setNotify] = useState(true)
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const project = projects.data?.find((p) => p.id === projectId) ?? null
  // Decided: updates only on live (active or completed) projects.
  const blocked = !!project && !canPostUpdate(project.status)
  const blockedNote =
    project?.status === 'draft'
      ? 'This update can’t be published because the project is still a draft. Submit the project for approval first.'
      : project?.status === 'declined'
        ? 'This update can’t be published because the project was declined.'
        : 'This update can’t be published until the admin approves the project.'

  const errors = {
    project: !project ? 'Choose a project.' : '',
    quickStatus: !quickStatus ? 'Choose a quick status.' : '',
    note: !note.trim() ? 'Share what has been done and what comes next.' : '',
  }
  const show = (k: keyof typeof errors) => (attempted ? errors[k] : '')

  const addFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !projectId) return
    setUploading(true)
    setError('')
    const res = await uploadProjectUpdateMedia(projectId, Array.from(files))
    setUploading(false)
    if (res.error) setError(res.error.message)
    else setUploads((u) => ({ projectId, items: [...(u.projectId === projectId ? u.items : []), ...res.data] }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    if (!project || blocked || !quickStatus || !note.trim()) {
      const first = !project ? `${ids}-project-anchor` : !quickStatus ? `${ids}-qs-${quickStatuses[0].value}` : `${ids}-note`
      document.getElementById(first)?.focus()
      return
    }
    setBusy(true)
    setError('')
    const res = await createProjectUpdate(project.id, {
      quickStatus,
      note: note.trim(),
      mediaIds: media.map((m) => m.id),
      notifyDonors: notify,
    })
    setBusy(false)
    if (res.error) {
      setError(res.error.message)
      return
    }
    navigate(paths.schoolProject(project.id), { replace: true })
  }

  return (
    <SchoolSubPage
      title="Post Progress Update"
      subtitle="Keep your alumni informed"
      backTo={projectId ? paths.schoolProject(projectId) : paths.schoolDashboard}
    >
      <form className="pu" onSubmit={submit} noValidate>
        <div className="sc-field" id={`${ids}-project-anchor`} tabIndex={-1}>
          <span className="sc-label pf-label" id={`${ids}-project-label`}>
            Project
          </span>
          <Dropdown
            className="pf-dropdown"
            variant="field"
            labelId={`${ids}-project-label`}
            placeholder={projects.loading ? 'Loading…' : 'Select project'}
            options={(projects.data ?? []).map((p) => ({ value: p.id, label: canPostUpdate(p.status) ? p.title : `${p.title} (${p.status === 'draft' ? 'draft' : p.status === 'declined' ? 'declined' : 'not approved yet'})` }))}
            value={projectId}
            onChange={(id) => setParams({ project: id }, { replace: true })}
            invalid={!!show('project')}
            disabled={!projects.data}
            describedBy={show('project') ? `${ids}-project-error` : undefined}
          />
          {projects.error && (
            <p className="sc-error">
              We couldn’t load your projects: {projects.error.message}.{' '}
              <button type="button" className="pu-link" onClick={projects.retry}>
                Try again
              </button>
            </p>
          )}
          {show('project') && (
            <p id={`${ids}-project-error`} className="sc-error">
              {show('project')}
            </p>
          )}
        </div>

        <fieldset className="pu-group" aria-describedby={show('quickStatus') ? `${ids}-qs-error` : undefined}>
          <legend className="sc-label pf-label">Quick status</legend>
          <div className="pu-chips">
            {quickStatuses.map((q) => (
              <label key={q.value} className="pu-chip">
                <input
                  id={`${ids}-qs-${q.value}`}
                  type="radio"
                  name={`${ids}-qs`}
                  value={q.value}
                  checked={quickStatus === q.value}
                  onChange={() => setQuickStatus(q.value)}
                />
                <span>{q.label}</span>
              </label>
            ))}
          </div>
          {show('quickStatus') && (
            <p id={`${ids}-qs-error`} className="sc-error">
              {show('quickStatus')}
            </p>
          )}
        </fieldset>

        <div className="sc-field">
          <label className="sc-label pf-label" htmlFor={`${ids}-note`}>
            Status note
          </label>
          <textarea
            id={`${ids}-note`}
            className="sc-input pf-input pu-note"
            rows={6}
            placeholder="Share what has been done and what comes next…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-invalid={!!show('note') || undefined}
            aria-describedby={show('note') ? `${ids}-note-error` : undefined}
          />
          {show('note') && (
            <p id={`${ids}-note-error`} className="sc-error">
              {show('note')}
            </p>
          )}
        </div>

        <div className="sc-field">
          <span className="sc-label pf-label" id={`${ids}-media`}>
            Media proof
          </span>
          {media.length > 0 && (
            <ul className="pu-media" aria-labelledby={`${ids}-media`}>
              {media.map((m) => (
                <li key={m.id} className="pu-media__item">
                  <img src={m.url} alt="" />
                  <button type="button" className="pf-media__remove" onClick={() => setMedia((list) => list.filter((x) => x.id !== m.id))}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className={`pu-add${!projectId || blocked ? ' is-disabled' : ''}`}>
            <input
              className="visually-hidden"
              type="file"
              accept="image/*,video/*"
              multiple
              disabled={!projectId || blocked || uploading}
              aria-describedby={`${ids}-media`}
              onChange={(e) => {
                void addFiles(e.target.files)
                e.target.value = ''
              }}
            />
            {uploading ? 'Uploading…' : '+ Add photos or videos'}
          </label>
        </div>

        <label className="pu-toggle">
          <span className="pu-toggle__text">
            <span className="pu-toggle__title">Notify Alumni</span>
            <span className="pu-toggle__sub">Send a push notification to donor and interested alumni</span>
          </span>
          <input type="checkbox" role="switch" className="pu-switch" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        </label>

        {blocked && (
          <p className="sc-notice" role="note">
            {blockedNote}
          </p>
        )}
        {error && (
          <p className="sc-alert" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="sc-btn pu-submit" disabled={busy || blocked}>
          {busy ? 'Publishing…' : 'Publish update'}
        </button>
      </form>
    </SchoolSubPage>
  )
}
