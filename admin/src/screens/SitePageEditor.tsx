import { useEffect, useRef, useState, type FormEvent } from 'react'
import { fetchSitePage, saveSitePage, type SitePage, type SitePageSlug } from '../api'
import { AdminSubPage, Loadable } from '../components/AdminLayout'
import { dateTime } from '../lib/format'
import { Markdown } from '../lib/markdown'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import './Admin.css'

const TITLE_MAX = 150
const BODY_MAX = 5000
const SECTIONS_MAX = 60

const wording = {
  help: { title: 'Help and FAQs', item: 'Question', heading: 'Question', body: 'Answer', add: 'Add a question' },
  terms: { title: 'Terms and privacy', item: 'Section', heading: 'Heading', body: 'Text', add: 'Add a section' },
}

/** `key` keeps each section's inputs in place while sections move. */
type Draft = { key: number; title: string; body: string }

/** "Help and FAQs" and "Terms and privacy": written here, read on the public site. */
export function SitePageEditor({ slug }: { slug: SitePageSlug }) {
  const page = useApi(() => fetchSitePage(slug), [slug])
  const [unsaved, setUnsaved] = useState(false)

  // Closing or reloading the tab; the Back button asks for itself.
  useEffect(() => {
    if (!unsaved) return
    const ask = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [unsaved])

  return (
    <AdminSubPage
      title={wording[slug].title}
      subtitle="Everyone can read this page on the public site"
      backTo={paths.settings}
      confirmLeave={unsaved ? 'Leave without saving? Your changes will be lost.' : undefined}
    >
      <Loadable loading={page.loading && !page.data} error={page.error} retry={page.retry}>
        {page.data && <Editor page={page.data} onUnsaved={setUnsaved} />}
      </Loadable>
    </AdminSubPage>
  )
}

function Editor({ page, onUnsaved }: { page: SitePage; onUnsaved: (unsaved: boolean) => void }) {
  const words = wording[page.slug]
  const [drafts, setDrafts] = useState<Draft[]>(() => page.sections.map((s, key) => ({ ...s, key })))
  const [updatedAt, setUpdatedAt] = useState(page.updatedAt)
  const nextKey = useRef(page.sections.length)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [missing, setMissing] = useState(false)
  const [preview, setPreview] = useState(false)
  const [added, setAdded] = useState<number | null>(null)

  const change = (next: Draft[]) => {
    setDrafts(next)
    setSaved(false)
    setError('')
    onUnsaved(true)
  }
  const edit = (key: number, patch: Partial<Draft>) => change(drafts.map((d) => (d.key === key ? { ...d, ...patch } : d)))
  const move = (from: number, to: number) => {
    const next = [...drafts]
    next.splice(to, 0, ...next.splice(from, 1))
    change(next)
  }
  const remove = (draft: Draft) => {
    if ((draft.title.trim() || draft.body.trim()) && !window.confirm(`Remove “${draft.title.trim() || 'this section'}”?`)) return
    change(drafts.filter((d) => d.key !== draft.key))
  }
  const add = () => {
    const key = nextKey.current++
    setAdded(key)
    change([...drafts, { key, title: '', body: '' }])
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setSaved(false)
    if (drafts.some((d) => !d.title.trim() || !d.body.trim())) {
      setMissing(true)
      return setError(`Fill in the ${words.heading.toLowerCase()} and ${words.body.toLowerCase()} everywhere, or remove the empty ones`)
    }
    setMissing(false)
    setError('')
    setBusy(true)
    const r = await saveSitePage(
      page.slug,
      drafts.map(({ title, body }) => ({ title, body })),
    )
    setBusy(false)
    if (r.error) {
      return setError(r.error.status === 413 ? 'This page is too long to save. Shorten it and try again' : r.error.message)
    }
    setUpdatedAt(r.data.updatedAt)
    setSaved(true)
    onUnsaved(false)
  }

  return (
    <form className="sp-form" onSubmit={save} noValidate>
      <div className="sp-top">
        <p className="ad-hint">{updatedAt ? `Last saved ${dateTime(updatedAt)}` : 'Not written yet'}</p>
        {drafts.length > 0 && (
          <button type="button" className="ad-link" aria-pressed={preview} onClick={() => setPreview(!preview)}>
            {preview ? 'Keep editing' : 'Preview'}
          </button>
        )}
      </div>

      {drafts.length === 0 && (
        <p className="ad-empty">Nothing here yet. Until you add something, visitors see “We're still writing this page”.</p>
      )}

      {preview ? (
        <div className="ad-card sp-preview">
          {drafts.map((d) => (
            <section key={d.key}>
              <h2>{d.title}</h2>
              <Markdown text={d.body} />
            </section>
          ))}
        </div>
      ) : (
        <>
          {drafts.length > 0 && (
            <p className="ad-hint">
              Start a line with “- ” for a list, put **two stars** around bold words, and write links as [our site](https://example.com).
            </p>
          )}
          {drafts.map((d, i) => {
            const id = `sp-${d.key}`
            const name = `${words.item} ${i + 1}`
            return (
              <fieldset key={d.key} className="ad-card sp-section" aria-label={name} disabled={busy}>
                <div className="ad-field">
                  <label className="ad-label" htmlFor={`${id}-title`}>
                    {words.heading} {i + 1}
                  </label>
                  <input
                    id={`${id}-title`}
                    className="ad-input"
                    maxLength={TITLE_MAX}
                    autoComplete="off"
                    autoFocus={d.key === added}
                    value={d.title}
                    aria-invalid={missing && !d.title.trim()}
                    onChange={(e) => edit(d.key, { title: e.target.value })}
                  />
                </div>
                <div className="ad-field">
                  <label className="ad-label" htmlFor={`${id}-body`}>
                    {words.body} {i + 1}
                  </label>
                  <textarea
                    id={`${id}-body`}
                    className="ad-textarea sp-body"
                    maxLength={BODY_MAX}
                    value={d.body}
                    aria-invalid={missing && !d.body.trim()}
                    onChange={(e) => edit(d.key, { body: e.target.value })}
                  />
                </div>
                <div className="sp-actions">
                  <button type="button" className="ad-link" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                    Move up
                  </button>
                  <button
                    type="button"
                    className="ad-link"
                    aria-label={`Move ${name} down`}
                    disabled={i === drafts.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    Move down
                  </button>
                  <button type="button" className="ad-link sp-remove" aria-label={`Remove ${name}`} onClick={() => remove(d)}>
                    Remove
                  </button>
                </div>
              </fieldset>
            )
          })}
          <button type="button" className="ad-btn ad-btn--outline" disabled={busy || drafts.length >= SECTIONS_MAX} onClick={add}>
            {words.add}
          </button>
        </>
      )}

      {error && (
        <p role="alert" className="ad-error">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="ad-success">
          Saved. The public site now shows this version.
        </p>
      )}
      <button type="submit" className="ad-btn ad-btn--primary" disabled={busy}>
        {busy ? 'Saving…' : 'Save and publish'}
      </button>
    </form>
  )
}
