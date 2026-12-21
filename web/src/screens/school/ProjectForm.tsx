import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  createProjectDraft,
  deleteProjectMedia,
  fetchMyProjectById,
  fetchProjectCategories,
  saveProjectBudgetItems,
  submitProjectForApproval,
  updateProject,
  uploadProjectMedia,
  type ApiError,
  type BudgetItem,
  type MyProject,
  type MyProjectMedia,
  type ProjectDraftDetails,
} from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { naira } from '../../lib/format'
import { isEditable } from '../../lib/schoolStatus'
import { Dropdown } from '../../components/Dropdown'
import { SchoolSubPage } from '../../components/SchoolLayout'
import { PitchEditor } from './PitchEditor'
import './School.css'

/** "Edit Project" (iPhone 66 / 69): loads the project, then the same form. */
export function EditProject() {
  const { projectId = '' } = useParams()
  const project = useApi(() => fetchMyProjectById(projectId), [projectId])

  if (!project.data) {
    return (
      <SchoolSubPage title="Edit Project" subtitle="Step through the details below" backTo={paths.schoolProject(projectId)}>
        {project.error ? (
          <p role="alert" className="sc-state">
            We couldn’t load this project: {project.error.message}.{' '}
            <button type="button" onClick={project.retry}>
              Try again
            </button>
          </p>
        ) : (
          <p role="status" className="sc-state">
            Loading project…
          </p>
        )}
      </SchoolSubPage>
    )
  }

  if (!isEditable(project.data.status)) {
    return (
      <SchoolSubPage title="Edit Project" subtitle="Step through the details below" backTo={paths.schoolProject(projectId)}>
        <p className="sc-notice">
          This project can’t be edited now. Only drafts and projects the admin sent back for changes can be edited.
        </p>
        <Link className="sc-btn sc-btn--outline" to={paths.schoolProject(projectId)}>
          View project
        </Link>
      </SchoolSubPage>
    )
  }

  return <ProjectForm key={project.data.id} existing={project.data} />
}

/** "Create Project" (iPhone 67). */
export function CreateProject() {
  return <ProjectForm existing={null} />
}

type BudgetRow = { key: string; item: string; quantity: string; cost: string }

type PendingFile = { key: string; file: File; url: string }

let rowKey = 0
const nextKey = () => `r${++rowKey}`

const toRow = (b: BudgetItem): BudgetRow => ({ key: nextKey(), item: b.item, quantity: String(b.quantity), cost: String(b.cost) })

/** "1,500,000" → 1500000; anything else → NaN. */
const parseNaira = (s: string) => (s.trim() === '' ? NaN : Number(s.replace(/[,\s₦]/g, '')))

const today = () => new Date().toISOString().slice(0, 10)

/**
 * The project form. Differences from the design, logged in the changes doc:
 * no "Payout account" (no money moves through Alumni Fund), a "Budget"
 * section for the reference's budget lines (cost is the price of one item),
 * and the pitch toolbar writes Markdown (bold, italic, lists, links).
 */
function ProjectForm({ existing }: { existing: MyProject | null }) {
  const navigate = useNavigate()
  const ids = useId()
  const categories = useApi(() => fetchProjectCategories(), [])
  const [projectId, setProjectId] = useState(existing?.id ?? null)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [categoryId, setCategoryId] = useState<string | null>(existing?.categoryId ?? null)
  const [target, setTarget] = useState(existing && existing.targetAmount > 0 ? String(existing.targetAmount) : '')
  const [date, setDate] = useState(existing?.targetCompletionDate ?? '')
  const [pitch, setPitch] = useState(existing?.pitch ?? '')
  const [budget, setBudget] = useState<BudgetRow[]>(
    existing && existing.budgetItems.length > 0 ? existing.budgetItems.map(toRow) : [{ key: nextKey(), item: '', quantity: '1', cost: '' }],
  )
  const [media, setMedia] = useState<MyProjectMedia[]>(existing?.media ?? [])
  const [pending, setPending] = useState<PendingFile[]>([])
  const [dragging, setDragging] = useState(false)
  const [mode, setMode] = useState<'draft' | 'submit' | null>(null)
  const [busy, setBusy] = useState<'draft' | 'submit' | null>(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const fieldId = (k: string) => `${ids}-${k}`

  const targetAmount = parseNaira(target)
  const lines = budget.filter((r) => r.item.trim() || r.cost.trim())
  // Decided: each line's cost is the price of one item.
  const lineTotal = (r: BudgetRow) => (Number(r.quantity) || 0) * (parseNaira(r.cost) || 0)
  const budgetTotal = lines.reduce((s, r) => s + lineTotal(r), 0)

  // Saving a draft needs only a title; submitting needs everything the admin reviews.
  const errorsFor = (which: 'draft' | 'submit' | null) => {
    const e: Record<string, string> = {}
    if (!which) return e
    if (!title.trim()) e.title = 'Enter a project title.'
    if (which === 'submit' && !categoryId) e.category = 'Choose a category.'
    if (target.trim() && !(targetAmount > 0)) e.target = 'Enter the amount in naira, e.g. 8500000.'
    else if (which === 'submit' && !target.trim()) e.target = 'Enter the target amount.'
    if (date && date < today()) e.date = 'Pick a date in the future.'
    else if (which === 'submit' && !date) e.date = 'Choose a target completion date.'
    if (which === 'submit' && !pitch.trim()) e.pitch = 'Describe the project.'
    lines.forEach((r) => {
      if (!r.item.trim()) e[`item-${r.key}`] = 'Name the item.'
      if (!(Number(r.quantity) >= 1)) e[`qty-${r.key}`] = 'At least 1.'
      if (!(parseNaira(r.cost) > 0)) e[`cost-${r.key}`] = 'Enter the price of one item.'
    })
    if (which === 'submit') {
      if (lines.length === 0) e.budget = 'Add at least one budget line.'
      else if (targetAmount > 0 && budgetTotal !== targetAmount)
        e.budget = `The budget lines add up to ${naira(budgetTotal)}; they must add up to the target, ${naira(targetAmount)}.`
    }
    return e
  }
  const errors = errorsFor(mode)
  const show = (k: string) => errors[k]

  const setRow = (key: string, patch: Partial<BudgetRow>) => setBudget((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const addFiles = (files: FileList | null) => {
    if (!files) return
    const next = Array.from(files)
      .filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'))
      .map((file) => ({ key: nextKey(), file, url: URL.createObjectURL(file) }))
    setPending((p) => [...p, ...next])
    setSaved(false)
  }

  const removeSaved = async (m: MyProjectMedia) => {
    if (!projectId) return
    const res = await deleteProjectMedia(projectId, m.id)
    if (res.error) setError(res.error.message)
    else setMedia((list) => list.filter((x) => x.id !== m.id))
  }

  /** Creates or updates the draft, its budget lines and new media. */
  const save = async (): Promise<{ id: string } | { error: ApiError }> => {
    const details: ProjectDraftDetails = {
      title: title.trim(),
      categoryId,
      targetAmount: targetAmount > 0 ? targetAmount : 0,
      targetCompletionDate: date || null,
      pitch: pitch.trim(),
    }
    let id = projectId
    if (!id) {
      const created = await createProjectDraft(details)
      if (created.error) return { error: created.error }
      id = created.data.projectId
      setProjectId(id)
    } else {
      const updated = await updateProject(id, details)
      if (updated.error) return { error: updated.error }
    }
    const items: BudgetItem[] = lines.map((r) => ({ item: r.item.trim(), quantity: Number(r.quantity), cost: parseNaira(r.cost) }))
    const savedBudget = await saveProjectBudgetItems(id, items)
    if (savedBudget.error) return { error: savedBudget.error }
    if (pending.length > 0) {
      const uploaded = await uploadProjectMedia(id, pending.map((p) => p.file))
      if (uploaded.error) return { error: uploaded.error }
      setMedia((m) => [...m, ...uploaded.data])
      setPending([])
    }
    return { id }
  }

  const run = async (which: 'draft' | 'submit') => {
    setMode(which)
    setError('')
    setSaved(false)
    const errs = errorsFor(which)
    const order = [
      'title',
      'category',
      'target',
      'date',
      'pitch',
      ...lines.flatMap((r) => [`item-${r.key}`, `qty-${r.key}`, `cost-${r.key}`]),
      'budget',
    ]
    const first = order.find((k) => errs[k])
    if (first) {
      // The error text renders on the next frame; focus the field it belongs to.
      requestAnimationFrame(() => document.getElementById(fieldId(first === 'budget' ? 'budget-add' : first))?.focus())
      return
    }
    setBusy(which)
    const res = await save()
    if ('error' in res) {
      setBusy(null)
      setError(res.error.message)
      return
    }
    if (which === 'draft') {
      setBusy(null)
      setSaved(true)
      if (!existing) navigate(paths.schoolEditProject(res.id), { replace: true })
      return
    }
    const submitted = await submitProjectForApproval(res.id)
    setBusy(null)
    if (submitted.error) {
      setError(`Your changes were saved, but the project wasn’t submitted: ${submitted.error.message}`)
      return
    }
    navigate(paths.schoolProject(res.id), { replace: true, state: { submitted: true } })
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    void run('submit')
  }

  const describe = (k: string) => (show(k) ? `${fieldId(k)}-error` : undefined)
  const errorText = (k: string) =>
    show(k) && (
      <p id={`${fieldId(k)}-error`} className="sc-error">
        {show(k)}
      </p>
    )

  return (
    <SchoolSubPage
      title={existing ? 'Edit Project' : 'Create Project'}
      subtitle={existing ? 'Step through the details below' : 'Create a project to be funded'}
      backTo={existing ? paths.schoolProject(existing.id) : paths.schoolDashboard}
      showBack={!!existing}
    >
      <form className="pf" onSubmit={submit} noValidate>
        {existing?.status === 'changes_requested' && existing.reviewerNote && (
          <div className="sc-notice" role="note">
            <strong>The admin asked for changes:</strong> {existing.reviewerNote}
          </div>
        )}

        <section className="pf-section" aria-labelledby={`${ids}-basic`}>
          <h2 id={`${ids}-basic`} className="pf-section__title">
            Basic information
          </h2>
          <div className="sc-field">
            <label className="sc-label pf-label" htmlFor={fieldId('title')}>
              Project title
            </label>
            <input
              id={fieldId('title')}
              className="sc-input pf-input"
              placeholder="e.g. Title of project"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={!!show('title') || undefined}
              aria-describedby={describe('title')}
            />
            {errorText('title')}
          </div>
          <div className="sc-field">
            <span className="sc-label pf-label" id={`${fieldId('category')}-label`}>
              Category
            </span>
            <Dropdown
              className="pf-dropdown"
              variant="field"
              labelId={`${fieldId('category')}-label`}
              placeholder={categories.loading ? 'Loading…' : 'Select category'}
              options={(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
              value={categoryId}
              onChange={setCategoryId}
              invalid={!!show('category')}
              disabled={!categories.data}
              describedBy={describe('category')}
            />
            {errorText('category')}
          </div>
          <div className="sc-field">
            <label className="sc-label pf-label" htmlFor={fieldId('target')}>
              Target funding amount
            </label>
            <div className="sc-money">
              <input
                id={fieldId('target')}
                className="sc-input pf-input"
                inputMode="numeric"
                value={target}
                onChange={(e) => setTarget(e.target.value.replace(/[^\d,]/g, ''))}
                aria-invalid={!!show('target') || undefined}
                aria-describedby={describe('target')}
              />
            </div>
            {errorText('target')}
          </div>
          <div className="sc-field">
            <label className="sc-label pf-label" htmlFor={fieldId('date')}>
              Target completion date
            </label>
            <input
              id={fieldId('date')}
              className="sc-input pf-input"
              type="date"
              min={today()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-invalid={!!show('date') || undefined}
              aria-describedby={describe('date')}
            />
            {errorText('date')}
          </div>
        </section>

        <section className="pf-section" aria-labelledby={`${ids}-media`}>
          <h2 id={`${ids}-media`} className="pf-section__title">
            Media
          </h2>
          {(media.length > 0 || pending.length > 0) && (
            <ul className="pf-media">
              {media.map((m) => (
                <li key={m.id} className="pf-media__item">
                  {m.type === 'video' ? <video src={m.url} muted /> : <img src={m.url} alt="" />}
                  <button type="button" className="pf-media__remove" onClick={() => removeSaved(m)}>
                    Remove
                  </button>
                </li>
              ))}
              {pending.map((p) => (
                <li key={p.key} className="pf-media__item is-pending">
                  {p.file.type.startsWith('video/') ? <video src={p.url} muted /> : <img src={p.url} alt="" />}
                  <span className="pf-media__tag">Uploads on save</span>
                  <button
                    type="button"
                    className="pf-media__remove"
                    onClick={() => {
                      URL.revokeObjectURL(p.url)
                      setPending((list) => list.filter((x) => x.key !== p.key))
                    }}
                  >
                    Remove<span className="visually-hidden"> {p.file.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label
            className={`pf-drop${dragging ? ' is-dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              addFiles(e.dataTransfer.files)
            }}
          >
            <input
              className="visually-hidden"
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />
            <span className="pf-drop__title">Drag and drop photos and videos</span>
            <span className="pf-drop__sub">or tap to browse · multiple files</span>
          </label>
        </section>

        <section className="pf-section" aria-labelledby={`${ids}-pitch`}>
          <h2 id={`${ids}-pitch`} className="pf-section__title">
            Pitch and budget
          </h2>
          <div className="sc-field">
            <label className="visually-hidden" htmlFor={fieldId('pitch')}>
              Pitch
            </label>
            <PitchEditor
              id={fieldId('pitch')}
              value={pitch}
              onChange={setPitch}
              invalid={!!show('pitch')}
              describedBy={describe('pitch')}
            />
            {errorText('pitch')}
          </div>

          <div className="pf-budget" role="group" aria-labelledby={`${ids}-budget`} aria-describedby={`${ids}-budget-hint`}>
            <h3 id={`${ids}-budget`} className="pf-budget__title">
              Budget
            </h3>
            <p id={`${ids}-budget-hint`} className="sc-hint">
              List what the money pays for, with the price of one of each. The admin checks that the total matches the target.
            </p>
            <ul className="pf-budget__rows">
              {budget.map((r, i) => (
                <li key={r.key} className="pf-line">
                  <div className="sc-field pf-line__item">
                    <label className="sc-label" htmlFor={fieldId(`item-${r.key}`)}>
                      Item {i + 1}
                    </label>
                    <input
                      id={fieldId(`item-${r.key}`)}
                      className="sc-input"
                      placeholder="e.g. Roofing sheets"
                      value={r.item}
                      onChange={(e) => setRow(r.key, { item: e.target.value })}
                      aria-invalid={!!show(`item-${r.key}`) || undefined}
                      aria-describedby={describe(`item-${r.key}`)}
                    />
                    {errorText(`item-${r.key}`)}
                  </div>
                  <div className="sc-field pf-line__qty">
                    <label className="sc-label" htmlFor={fieldId(`qty-${r.key}`)}>
                      Qty
                    </label>
                    <input
                      id={fieldId(`qty-${r.key}`)}
                      className="sc-input"
                      inputMode="numeric"
                      value={r.quantity}
                      onChange={(e) => setRow(r.key, { quantity: e.target.value.replace(/\D/g, '') })}
                      aria-invalid={!!show(`qty-${r.key}`) || undefined}
                      aria-describedby={describe(`qty-${r.key}`)}
                    />
                    {errorText(`qty-${r.key}`)}
                  </div>
                  <div className="sc-field pf-line__cost">
                    <label className="sc-label" htmlFor={fieldId(`cost-${r.key}`)}>
                      Unit cost
                    </label>
                    <div className="sc-money">
                      <input
                        id={fieldId(`cost-${r.key}`)}
                        className="sc-input"
                        inputMode="numeric"
                        value={r.cost}
                        onChange={(e) => setRow(r.key, { cost: e.target.value.replace(/[^\d,]/g, '') })}
                        aria-invalid={!!show(`cost-${r.key}`) || undefined}
                        aria-describedby={describe(`cost-${r.key}`)}
                      />
                    </div>
                    {errorText(`cost-${r.key}`)}
                    {Number(r.quantity) > 1 && parseNaira(r.cost) > 0 && (
                      <p className="sc-hint pf-line__sum">Line total {naira(lineTotal(r))}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="pf-line__remove"
                    onClick={() => setBudget((rows) => (rows.length > 1 ? rows.filter((x) => x.key !== r.key) : [{ key: nextKey(), item: '', quantity: '1', cost: '' }]))}
                  >
                    Remove<span className="visually-hidden"> item {i + 1}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              id={fieldId('budget-add')}
              type="button"
              className="pf-budget__add"
              onClick={() => setBudget((rows) => [...rows, { key: nextKey(), item: '', quantity: '1', cost: '' }])}
            >
              + Add budget line
            </button>
            <p className="pf-budget__total" aria-live="polite">
              Total {naira(budgetTotal)}
              {targetAmount > 0 && <span className="sc-hint"> of {naira(targetAmount)} target</span>}
            </p>
            {errorText('budget')}
          </div>
        </section>

        {error && (
          <p className="sc-alert" role="alert">
            {error}
          </p>
        )}
        {saved && (
          <p className="sc-success" role="status">
            Draft saved.
          </p>
        )}

        <div className="pf-actions">
          <button type="button" className="sc-btn sc-btn--outline pf-btn" disabled={!!busy} onClick={() => run('draft')}>
            {busy === 'draft' ? 'Saving…' : 'Save draft'}
          </button>
          <button type="submit" className="sc-btn pf-btn" disabled={!!busy}>
            {busy === 'submit' ? 'Submitting…' : 'Submit for approval'}
          </button>
        </div>
      </form>
    </SchoolSubPage>
  )
}
