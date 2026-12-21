import { useId, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import {
  createContribution,
  fetchContributionSummary,
  fetchProjectBySlug,
  type ContributionSummary,
  type ContributionVisibility,
  type GraduationSet,
  type ProjectDetail,
} from '../api'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { naira } from '../lib/format'
import { coverOf, schoolOf } from '../lib/project'
import { FlowError, FlowPage } from '../components/FlowPage'
import { Dropdown } from '../components/Dropdown'
import sparkles from '../assets/figma/sparkles.svg'
import lockKeyhole from '../assets/figma/lock-keyhole.svg'
import arrowRightWhite from '../assets/figma/arrow-right-white.svg'
import './Contribution.css'

/**
 * Contribute, step 1 of 2 (/p/:slug/contribute): amount and how the giver
 * appears. "Fund" saves a pledge with createContribution; no money moves
 * here, the school emails the giver its account details.
 * ?amount= pre-fills the amount ("Fund Entire Project" sends the remainder).
 */
export function Contribute() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const project = useApi(() => fetchProjectBySlug(slug), [slug])
  const p = project.data

  return (
    <FlowPage barTitle="Contribute" heading="Contribute" backTo={paths.project(slug)}>
      {project.loading && !p && <p className="cf-state">Loading project…</p>}
      {project.error && <FlowError error={project.error} onRetry={project.retry} />}
      {p && <SummaryLoader key={p.id} slug={slug} project={p} requested={Number(params.get('amount')) || null} />}
    </FlowPage>
  )
}

function SummaryLoader({ slug, project, requested }: { slug: string; project: ProjectDetail; requested: number | null }) {
  const summary = useApi(() => fetchContributionSummary(project.id), [project.id])
  if (summary.error) return <FlowError error={summary.error} onRetry={summary.retry} />
  if (!summary.data) return <p className="cf-state">Loading project…</p>
  if (summary.data.amountRemaining <= 0) {
    return (
      <div className="cf-state">
        <p className="cf-state__title">This project is fully funded</p>
        <p>Thank you. {summary.data.schoolName} has every pledge it needs for this project.</p>
      </div>
    )
  }
  return <ContributeForm slug={slug} project={project} summary={summary.data} requested={requested} />
}

const SUGGESTED = [5_000, 10_000, 25_000, 50_000]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NO_SETS: GraduationSet[] = []

type Field = 'amount' | 'fullName' | 'set' | 'email'

function ContributeForm({
  slug,
  project: p,
  summary,
  requested,
}: {
  slug: string
  project: ProjectDetail
  summary: ContributionSummary
  requested: number | null
}) {
  const navigate = useNavigate()
  const ids = useId()
  const remaining = summary.amountRemaining
  const minimum = Math.min(summary.minimumAmount, remaining)

  const [mode, setMode] = useState<'partial' | 'full'>(requested !== null && requested >= remaining ? 'full' : 'partial')
  const [amountText, setAmountText] = useState(() =>
    String(Math.min(requested ?? 25_000, remaining)),
  )
  const [visibility, setVisibility] = useState<ContributionVisibility>('public')
  const [fullName, setFullName] = useState('')
  const [setId, setSetId] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [dedication, setDedication] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const fieldRefs = useRef<Partial<Record<Field, HTMLElement | null>>>({})

  const school = schoolOf(p.school)
  // The sets come with the project, from the school's graduation timeframe.
  const setOptions = (school.graduationSets ?? NO_SETS).map((s) => ({ value: s.id, label: s.label }))
  const needsSet = setOptions.length > 0
  const setLabel = setOptions.find((o) => o.value === setId)?.label

  const amount = mode === 'full' ? remaining : Number(amountText || 0)
  const name = fullName.trim()
  // "Visible as" is the giver's name only (decided); the set shows in the preview.
  const visibleAs = visibility === 'anonymous' ? 'Anonymous Supporter' : name || 'Your name'

  const errors: Partial<Record<Field, string>> = {}
  if (mode === 'partial') {
    if (amount < minimum) errors.amount = `Enter at least ${naira(minimum)}.`
    else if (amount > remaining) errors.amount = `The project needs ${naira(remaining)} more. Choose “Entire project” to cover it.`
  }
  const isPublic = visibility === 'public'
  if (isPublic && !name) errors.fullName = 'Enter your name or your class set group.'
  if (isPublic && needsSet && !setId) errors.set = 'Choose your graduation set.'
  if (!EMAIL.test(email.trim())) errors.email = 'Enter the email address for your receipt.'
  const shown = (f: Field) => (attempted ? errors[f] : undefined)

  const choosePartial = (value?: number) => {
    setMode('partial')
    if (value !== undefined) setAmountText(String(value))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    setSubmitError('')
    const firstInvalid = (['amount', 'fullName', 'set', 'email'] as Field[]).find((f) => errors[f])
    if (firstInvalid) {
      const el = fieldRefs.current[firstInvalid]
      el?.focus()
      return
    }
    setSubmitting(true)
    const { data, error } = await createContribution({
      projectId: p.id,
      amount,
      isFullRemaining: mode === 'full',
      visibility,
      fullName: isPublic ? name : undefined,
      graduationSetId: isPublic ? setId : null,
      receiptEmail: email.trim(),
      dedication: dedication.trim() || undefined,
    })
    setSubmitting(false)
    if (error) {
      setSubmitError(error.message)
      return
    }
    // Replace this page, so Back from the confirmation can't send the pledge twice.
    navigate(paths.contributionConfirmed(slug, data.reference), { replace: true })
  }

  const cover = coverOf(p)
  const place = p.location.split(',').pop()?.trim() || p.location
  const errorId = (f: Field) => `${ids}-${f}-error`

  return (
    <form className="cf-panel cf-form" onSubmit={submit} noValidate>
      <div className="cf-form__column">
        <header className="cf-intro">
          <p className="cf-eyebrow">Amount &amp; privacy · Step 1 of 2</p>
          <h2 className="cf-intro__title">Be part of their brighter future.</h2>
          <p className="cf-intro__lead">Your support. Your choice. A real difference.</p>
        </header>

        <div className="cf-project">
          {cover && <img className="cf-project__photo" src={cover} alt="" width={76} height={82} />}
          <div className="cf-project__text">
            <p className="cf-project__title">{p.headline ?? summary.title}</p>
            <p className="cf-project__school">
              {summary.schoolName} · {place}
            </p>
            <p className="cf-project__status">
              {[summary.isSchoolVerified ? 'Verified school' : null, `${summary.percentFunded}% funded`]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>

        <section className="cf-section" aria-labelledby={`${ids}-s1`}>
          <h2 id={`${ids}-s1`} className="cf-section__title">
            1. Choose your contribution
          </h2>
          <p className="cf-section__lead">Every amount helps restore a safe place to learn.</p>

          <div className="cf-toggle" role="group" aria-label="How much to give">
            <button type="button" className="cf-toggle__option" aria-pressed={mode === 'partial'} onClick={() => choosePartial()}>
              Partial amount
            </button>
            <button type="button" className="cf-toggle__option" aria-pressed={mode === 'full'} onClick={() => setMode('full')}>
              Entire project
            </button>
          </div>

          <div className="cf-amounts" role="group" aria-label="Suggested amounts">
            {SUGGESTED.map((value) => (
              <button
                key={value}
                type="button"
                className="cf-amount"
                aria-pressed={mode === 'partial' && amount === value}
                disabled={value > remaining}
                onClick={() => choosePartial(value)}
              >
                {naira(value)}
              </button>
            ))}
          </div>

          <div className="cf-field">
            <label className="cf-field__label cf-field__label--strong" htmlFor={`${ids}-amount`}>
              Amount (NGN)
            </label>
            <div className={`cf-money${shown('amount') ? ' is-invalid' : ''}`}>
              <input
                ref={(el) => {
                  fieldRefs.current.amount = el
                }}
                id={`${ids}-amount`}
                className="cf-money__input"
                inputMode="numeric"
                autoComplete="off"
                value={amount ? naira(amount) : ''}
                placeholder="₦0"
                aria-invalid={!!shown('amount')}
                aria-describedby={`${ids}-amount-hint${shown('amount') ? ` ${errorId('amount')}` : ''}`}
                onChange={(e) => {
                  setMode('partial')
                  setAmountText(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12))
                }}
              />
              <span className="cf-money__unit" aria-hidden="true">
                NGN
              </span>
            </div>
            <p id={`${ids}-amount-hint`} className="cf-field__hint">
              Minimum {naira(minimum)} · Up to {naira(remaining)}
            </p>
            <FieldError id={errorId('amount')} message={shown('amount')} />
          </div>

          {mode === 'partial' && (
            <div className="cf-cover">
              <img src={sparkles} width={19} height={19} alt="" />
              <div>
                <p>Want to fund the entire project?</p>
                <button type="button" className="cf-cover__link" onClick={() => setMode('full')}>
                  Cover the remaining {naira(remaining)} →
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="cf-form__column">
        <section className="cf-section" aria-labelledby={`${ids}-s2`}>
          <h2 id={`${ids}-s2`} className="cf-section__title">
            2. Choose how you appear
          </h2>

          <div className="cf-identity">
            <div className="cf-toggle cf-toggle--outlined" role="group" aria-label="How you appear">
              <button
                type="button"
                className="cf-toggle__option"
                aria-pressed={visibility === 'public'}
                onClick={() => setVisibility('public')}
              >
                Public Supporter
              </button>
              <button
                type="button"
                className="cf-toggle__option"
                aria-pressed={visibility === 'anonymous'}
                onClick={() => setVisibility('anonymous')}
              >
                Keep Me Anonymous
              </button>
            </div>

            <p className="cf-preview__label" id={`${ids}-preview`}>
              Contributor detail preview
            </p>
            <div className="cf-preview" aria-labelledby={`${ids}-preview`} role="group">
              {visibility === 'anonymous' ? (
                <>
                  <span className="cf-preview__name">Anonymous Supporter</span>
                  {/* Takes the set badge's place, as in the design. */}
                  <span className="cf-preview__set">Anonymous</span>
                </>
              ) : (
                <>
                  {/* Display only: the name is typed in "Full name / Class set group". */}
                  <span className={`cf-preview__name${name ? '' : ' is-empty'}`}>{name || 'Your name'}</span>
                  {setLabel && <span className="cf-preview__set">{setLabel}</span>}
                </>
              )}
              <span className="cf-preview__amount">{naira(amount)}</span>
            </div>
          </div>

          <div className="cf-fields">
            {/* Anonymous givers aren't asked for a name. What they typed is
                kept, so switching back to Public restores it. */}
            {isPublic && (
              <div className="cf-field">
                <label className="cf-field__label" htmlFor={`${ids}-name`}>
                  Full name / Class set group *
                </label>
                <input
                  ref={(el) => {
                    fieldRefs.current.fullName = el
                  }}
                  id={`${ids}-name`}
                  className="cf-input"
                  autoComplete="name"
                  placeholder="Teen Tribes"
                  value={fullName}
                  required
                  aria-invalid={!!shown('fullName')}
                  aria-describedby={shown('fullName') ? errorId('fullName') : undefined}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <FieldError id={errorId('fullName')} message={shown('fullName')} />
              </div>
            )}

            <div className="cf-fields__pair">
              {/* Public pledges only. Without sets (none listed, or they couldn't
                  load) it's greyed out and not required. */}
              {isPublic && (
                <div
                  className="cf-field"
                  ref={(el) => {
                    fieldRefs.current.set = el?.querySelector('button') ?? null
                  }}
                >
                  <p className="cf-field__label" id={`${ids}-set-label`}>
                    Graduation set{needsSet ? ' *' : ''}
                  </p>
                  <Dropdown
                    variant="field"
                    labelId={`${ids}-set-label`}
                    placeholder={needsSet ? 'Select set' : 'No sets listed'}
                    options={setOptions}
                    value={setId}
                    onChange={setSetId}
                    disabled={!needsSet}
                    invalid={!!shown('set')}
                    describedBy={shown('set') ? errorId('set') : !needsSet ? `${ids}-set-hint` : undefined}
                  />
                  {!needsSet && (
                    <p id={`${ids}-set-hint`} className="cf-field__hint">
                      This school hasn’t listed its sets yet. You can still contribute.
                    </p>
                  )}
                  <FieldError id={errorId('set')} message={shown('set')} />
                </div>
              )}
              <div className="cf-field">
                <label className="cf-field__label" htmlFor={`${ids}-email`}>
                  {isPublic ? 'Receipt email *' : 'Private receipt email (never displayed publicly) *'}
                </label>
                <input
                  ref={(el) => {
                    fieldRefs.current.email = el
                  }}
                  id={`${ids}-email`}
                  className="cf-input"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  required
                  aria-invalid={!!shown('email')}
                  aria-describedby={shown('email') ? errorId('email') : undefined}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <FieldError id={errorId('email')} message={shown('email')} />
              </div>
            </div>

            <div className="cf-field">
              <label className="cf-field__label" htmlFor={`${ids}-dedication`}>
                Project dedication (optional)
              </label>
              <textarea
                id={`${ids}-dedication`}
                className="cf-input cf-input--area"
                placeholder="In honour of our house master and classmates…"
                maxLength={200}
                rows={3}
                value={dedication}
                onChange={(e) => setDedication(e.target.value)}
              />
            </div>
          </div>

          <p className="cf-privacy">
            <img src={lockKeyhole} width={16} height={16} alt="" />
            Anonymous hides your identity from the school and public lists. Only Alumnifund can access your details for
            receipts and support.
          </p>
        </section>

        <section className="cf-review" aria-labelledby={`${ids}-review`}>
          <h2 id={`${ids}-review`} className="cf-review__title">
            Your contribution
          </h2>
          <div className="cf-review__row">
            <span>Project support</span>
            <strong className="cf-review__amount">{naira(amount)}</strong>
          </div>
          <div className="cf-review__row">
            <span>Visible as</span>
            <span className="cf-review__visible">{visibleAs}</span>
          </div>
          <hr className="cf-divider" />
          <button type="submit" className="cf-btn cf-btn--blue cf-btn--fund" disabled={submitting}>
            {submitting ? 'Sending…' : 'Fund'}
            {!submitting && <img src={arrowRightWhite} width={18} height={18} alt="" />}
          </button>
          {submitError && (
            <p className="cf-error" role="alert">
              {submitError}. Your pledge wasn’t sent; please try again.
            </p>
          )}
          <p className="cf-review__note">You’ll be sent the school’s contact details by email.</p>
        </section>
      </div>
    </form>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="cf-error">
      {message}
    </p>
  )
}
