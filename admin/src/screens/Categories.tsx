import { useState, type FormEvent } from 'react'
import { createCategory, fetchAdminCategories, renameCategory, type AdminCategory } from '../api'
import { AdminSubPage, Loadable } from '../components/AdminLayout'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import './Admin.css'

const NAME_MAX = 40

/** "Project categories": what schools choose from and alumni filter by. Not in the designs. */
export function Categories() {
  const list = useApi(fetchAdminCategories, [])
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [added, setAdded] = useState('')

  const add = async (e: FormEvent) => {
    e.preventDefault()
    setAdded('')
    if (!name.trim()) return setError('Enter a category name')
    setError('')
    setBusy(true)
    const r = await createCategory(name.trim())
    setBusy(false)
    if (r.error) return setError(r.error.message)
    setName('')
    setAdded(r.data.name)
    list.retry()
  }

  return (
    <AdminSubPage
      title="Project categories"
      subtitle="Schools pick one for each project, and alumni filter by them"
      backTo={paths.settings}
    >
      <form className="ad-card ct-add" onSubmit={add} noValidate>
        <div className="ad-field">
          <label className="ad-label" htmlFor="ct-name">
            New category
          </label>
          <input
            id="ct-name"
            className="ad-input"
            maxLength={NAME_MAX}
            autoComplete="off"
            value={name}
            aria-invalid={!!error}
            aria-describedby={error ? 'ct-error' : undefined}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <button type="submit" className="ad-btn ad-btn--primary" disabled={busy}>
          {busy ? 'Adding…' : 'Add category'}
        </button>
        {error && (
          <p id="ct-error" role="alert" className="ad-error">
            {error}
          </p>
        )}
        {added && (
          <p role="status" className="ad-success">
            Added “{added}”.
          </p>
        )}
      </form>

      <h2 className="ad-section-title">Categories</h2>
      <Loadable loading={list.loading && !list.data} error={list.error} retry={list.retry}>
        {list.data?.length === 0 ? (
          <p className="ad-empty">No categories yet. Schools can't create projects until you add one.</p>
        ) : (
          <ul className="ad-card ct-list">
            {list.data?.map((c) => (
              <CategoryRow key={c.id} category={c} onRenamed={list.retry} />
            ))}
          </ul>
        )}
      </Loadable>
    </AdminSubPage>
  )
}

function CategoryRow({ category, onRenamed }: { category: AdminCategory; onRenamed: () => void }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const count = category.projectCount
  const inputId = `ct-${category.id}`

  const close = () => {
    setEditing(false)
    setError('')
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError('Enter a category name')
    if (name.trim() === category.name) return close()
    setBusy(true)
    const r = await renameCategory(category.id, name.trim())
    setBusy(false)
    if (r.error) return setError(r.error.message)
    close()
    onRenamed()
  }

  if (!editing) {
    return (
      <li className="ct-row">
        <div>
          <p className="ct-row__name">{category.name}</p>
          <p className="ad-hint">{count === 1 ? '1 project' : `${count} projects`}</p>
        </div>
        <button
          type="button"
          className="ad-link"
          aria-label={`Edit ${category.name}`}
          onClick={() => {
            setName(category.name)
            setEditing(true)
          }}
        >
          Edit
        </button>
      </li>
    )
  }

  return (
    <li className="ct-row">
      <form className="ct-edit" onSubmit={save} noValidate>
        <div className="ad-field">
          <label className="ad-label" htmlFor={inputId}>
            Category name
          </label>
          <input
            id={inputId}
            className="ad-input"
            maxLength={NAME_MAX}
            autoComplete="off"
            autoFocus
            value={name}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
            }}
          />
        </div>
        {count > 0 && (
          <p className="ad-hint">
            The new name will also show on {count === 1 ? 'the project' : `the ${count} projects`} in this category.
          </p>
        )}
        {error && (
          <p id={`${inputId}-error`} role="alert" className="ad-error">
            {error}
          </p>
        )}
        <div className="ct-edit__actions">
          <button type="submit" className="ad-btn ad-btn--primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className="ad-btn ad-btn--outline" disabled={busy} onClick={close}>
            Cancel
          </button>
        </div>
      </form>
    </li>
  )
}
