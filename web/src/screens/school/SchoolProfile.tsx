import { useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { useNavigate } from 'react-router'
import {
  logout,
  requestSchoolDetailsChange,
  saveMyGraduationYears,
  uploadMySchoolLogo,
  withdrawSchoolChangeRequest,
  type MySchoolProfile,
  type SchoolChangeRequest,
  type SchoolDetailField,
} from '../../api'
import { paths } from '../../paths'
import { EMAIL, formatPhone, toE164Nigeria } from '../../lib/schoolStatus'
import { SchoolTabPage } from '../../components/SchoolLayout'
import { Dropdown } from '../../components/Dropdown'
import { initials, useSchoolArea } from '../../lib/schoolArea'
import camera from '../../assets/school/camera-white.svg'
import './School.css'

/** "School Profile" (iPhone 45). */
export function SchoolProfile() {
  const { profile } = useSchoolArea()
  return (
    <SchoolTabPage title="School Profile" subtitle="Edit your profile, request changes and log out" tab="profile">
      <div className="only-desktop sc-desk-heading">
        <h2 className="sc-desk-heading__title">School Profile</h2>
        <p className="sc-desk-heading__sub">Edit your profile, request changes and log out</p>
      </div>
      {profile ? (
        <ProfileForm key={JSON.stringify(profile)} profile={profile} />
      ) : (
        <p role="status" className="sc-state">
          Loading profile…
        </p>
      )}
    </SchoolTabPage>
  )
}

const fieldLabel: Record<SchoolDetailField, string> = {
  name: 'School name',
  address: 'Address',
  contactName: 'Contact person',
  contactRole: 'Role',
  email: 'Email',
  phone: 'Phone',
}

/** The values a waiting request asks for, so the form continues from it. */
function startingValues(profile: MySchoolProfile) {
  const pending = profile.latestChangeRequest?.status === 'pending' ? profile.latestChangeRequest : null
  const to = (field: SchoolDetailField, current: string) => pending?.changes.find((c) => c.field === field)?.to ?? current
  const p = profile.contactPerson
  return {
    name: to('name', profile.name),
    address: to('address', profile.address),
    person: {
      fullName: to('contactName', p.fullName),
      role: to('contactRole', p.role),
      email: to('email', p.email),
      phone: formatPhone(to('phone', p.phone)),
    },
    reason: pending?.reason ?? '',
    pending,
  }
}

/**
 * Every detail change waits for admin approval. Until then the current
 * details stay in use, and projects and pledges carry on as they are.
 */
function ProfileForm({ profile }: { profile: MySchoolProfile }) {
  const navigate = useNavigate()
  const { refreshProfile } = useSchoolArea()
  const ids = useId()
  const [start] = useState(() => startingValues(profile))
  const [name, setName] = useState(start.name)
  const [address, setAddress] = useState(start.address)
  const [person, setPerson] = useState(start.person)
  const [reason, setReason] = useState(start.reason)
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const phone = toE164Nigeria(person.phone)
  const current = profile.contactPerson
  // Only the fields that differ from the current details are sent.
  const diff = {
    name: name.trim() !== profile.name ? name.trim() : undefined,
    address: address.trim() !== profile.address ? address.trim() : undefined,
    fullName: person.fullName.trim() !== current.fullName ? person.fullName.trim() : undefined,
    role: person.role.trim() !== current.role ? person.role.trim() : undefined,
    email: person.email.trim() !== current.email ? person.email.trim() : undefined,
    phone: phone && phone !== toE164Nigeria(current.phone) ? phone : undefined,
  }
  const nameChanged = diff.name !== undefined
  const changed = Object.values(diff).some((v) => v !== undefined)

  const errors: Record<string, string> = {}
  if (!name.trim()) errors.name = 'Enter the school’s name.'
  if (!address.trim()) errors.address = 'Enter the school’s address.'
  if (!person.fullName.trim()) errors.fullName = 'Enter the contact person’s full name.'
  if (!person.role.trim()) errors.role = 'Enter their role.'
  if (!EMAIL.test(person.email.trim())) errors.email = 'Enter a valid email address.'
  if (!phone) errors.phone = 'Enter a Nigerian phone number, e.g. 0803 000 0000.'
  if (nameChanged && !reason.trim()) errors.reason = 'Say why the name is changing.'
  const show = (k: string) => (attempted ? errors[k] : undefined)

  const send = async (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    setError('')
    const first = ['name', 'address', 'fullName', 'role', 'email', 'phone', 'reason'].find((k) => errors[k])
    if (first) {
      document.getElementById(`${ids}-${first}`)?.focus()
      return
    }
    if (!changed) {
      setError(
        start.pending
          ? 'These are your current details. To cancel the waiting request, use “Withdraw request” above.'
          : 'Nothing has changed.',
      )
      return
    }
    setBusy(true)
    const contactPerson = { fullName: diff.fullName, role: diff.role, email: diff.email, phone: diff.phone }
    const res = await requestSchoolDetailsChange({
      name: diff.name,
      address: diff.address,
      contactPerson: Object.values(contactPerson).some((v) => v !== undefined) ? contactPerson : undefined,
      reason: reason.trim(),
    })
    setBusy(false)
    if (res.error) {
      setError(res.error.message)
      return
    }
    refreshProfile()
  }

  const signOut = async () => {
    await logout()
    navigate(paths.schoolLogin, { replace: true })
  }

  const input = (k: string, label: string, value: string, onChange: (v: string) => void, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="sc-field">
      <label className="sp-label" htmlFor={`${ids}-${k}`}>
        {label}
      </label>
      <input
        id={`${ids}-${k}`}
        className="sp-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!show(k) || undefined}
        aria-describedby={show(k) ? `${ids}-${k}-error` : undefined}
        {...props}
      />
      {show(k) && (
        <p id={`${ids}-${k}-error`} className="sc-error">
          {show(k)}
        </p>
      )}
    </div>
  )

  return (
    <>
      <LogoCard profile={profile} />

      <GraduationYearsCard key={`${profile.firstSetYear}-${profile.lastSetYear}`} profile={profile} />

      <RequestStatus request={profile.latestChangeRequest} />

      <form className="sp-form" onSubmit={send} noValidate>
        <p className="sc-notice">
          Changes to your school’s details need admin approval. Until then your current details stay in use, and your
          projects and pledges carry on as normal.
        </p>

        <section className="sp-card" aria-labelledby={`${ids}-details`}>
          <h2 id={`${ids}-details`} className="sp-card__title">
            School details
          </h2>
          {input('name', 'School name', name, setName, { autoComplete: 'organization' })}
          {input('address', 'Address', address, setAddress, { autoComplete: 'street-address' })}
        </section>

        <section className="sp-card" aria-labelledby={`${ids}-person`}>
          <h2 id={`${ids}-person`} className="sp-card__title">
            Official contact person
          </h2>
          {input('fullName', 'Full name', person.fullName, (v) => setPerson((p) => ({ ...p, fullName: v })), { autoComplete: 'name' })}
          {input('role', 'Role', person.role, (v) => setPerson((p) => ({ ...p, role: v })))}
          {input('email', 'Email', person.email, (v) => setPerson((p) => ({ ...p, email: v })), { type: 'email', autoComplete: 'email' })}
          {input('phone', 'Phone', person.phone, (v) => setPerson((p) => ({ ...p, phone: v })), { type: 'tel', autoComplete: 'tel' })}
        </section>

        <section className="sp-card" aria-labelledby={`${ids}-why`}>
          <h2 id={`${ids}-why`} className="sp-card__title">
            Reason for the change
          </h2>
          {input('reason', nameChanged ? 'Reason (needed for a name change)' : 'Reason (optional)', reason, setReason, {
            placeholder: 'e.g. We have a new principal',
          })}
        </section>

        {error && (
          <p className="sc-alert" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="sc-btn sp-save" disabled={busy}>
          {busy ? 'Sending…' : start.pending ? 'Update request' : 'Send for approval'}
        </button>
      </form>

      <button type="button" className="sc-btn sc-btn--danger sp-signout" onClick={signOut}>
        Sign out
      </button>
    </>
  )
}

/** The latest change request: waiting (with Withdraw) or declined. */
function RequestStatus({ request }: { request: SchoolChangeRequest | null }) {
  const { refreshProfile } = useSchoolArea()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!request || request.status === 'approved') return null

  const withdraw = async () => {
    setBusy(true)
    setError('')
    const res = await withdrawSchoolChangeRequest(request.requestId)
    setBusy(false)
    if (res.error) setError(res.error.message)
    else refreshProfile()
  }

  const declined = request.status === 'declined'
  return (
    <section className={`sp-request${declined ? ' sp-request--declined' : ''}`} role="status" aria-label="Change request">
      <p className="sp-request__title">{declined ? 'Your change request was declined' : 'Changes waiting for admin approval'}</p>
      <p className="sp-request__meta">
        Sent {new Date(request.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        {declined ? ' · Your details were not changed.' : ' · Your current details stay in use until then.'}
      </p>
      <ul className="sp-request__list">
        {request.changes.map((c) => (
          <li key={c.field}>
            <span className="sp-request__field">{fieldLabel[c.field]}:</span> <span className="sp-request__from">{c.field === 'phone' ? formatPhone(c.from) : c.from}</span>{' '}
            → <strong>{c.field === 'phone' ? formatPhone(c.to) : c.to}</strong>
          </li>
        ))}
      </ul>
      {declined && request.adminNote && <p className="sp-request__note">Admin’s note: “{request.adminNote}”</p>}
      {!declined && (
        <button type="button" className="sp-link sp-request__withdraw" onClick={withdraw} disabled={busy}>
          {busy ? 'Withdrawing…' : 'Withdraw request'}
        </button>
      )}
      {error && (
        <p className="sc-error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}

function LogoCard({ profile }: { profile: MySchoolProfile }) {
  const { refreshProfile } = useSchoolArea()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const upload = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    setBusy(true)
    setError('')
    const res = await uploadMySchoolLogo(file)
    setBusy(false)
    if (res.error) setError(res.error.message)
    else refreshProfile()
  }

  return (
    <section className="sp-card sp-logo">
      <div className="sp-logo__avatar">
        {profile.logoUrl ? <img src={profile.logoUrl} alt="" /> : <span aria-hidden="true">{initials(profile.name)}</span>}
        <button type="button" className="sp-logo__camera" onClick={() => input.current?.click()} disabled={busy} aria-label="Change school logo">
          <img src={camera} width={18} height={18} alt="" />
        </button>
        <input
          ref={input}
          className="visually-hidden"
          type="file"
          accept="image/*"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            void upload(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      <div>
        <p className="sp-logo__title">School logo</p>
        {busy && (
          <p className="sc-hint" role="status">
            Uploading…
          </p>
        )}
        {error && (
          <p className="sc-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  )
}

const setLabel = (year: number) => `’${String(year).slice(2)} Set`

/**
 * "Graduation sets": the years the school's alumni graduated in. Givers pick
 * their set from these when they fund one of its projects. Saved straight
 * away, like the logo.
 */
function GraduationYearsCard({ profile }: { profile: MySchoolProfile }) {
  const { refreshProfile } = useSchoolArea()
  const ids = useId()
  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: thisYear - 1950 + 1 }, (_, i) => String(thisYear - i))
  const options = years.map((y) => ({ value: y, label: y }))
  const saved =
    profile.firstSetYear !== null && profile.lastSetYear !== null ? { from: profile.firstSetYear, to: profile.lastSetYear } : null
  const [from, setFrom] = useState<string | null>(saved ? String(saved.from) : null)
  const [to, setTo] = useState<string | null>(saved ? String(saved.to) : null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    if (!from || !to) {
      setError('Choose the first and the last year.')
      return
    }
    if (Number(from) > Number(to)) {
      setError('The first year must come before the last.')
      return
    }
    setBusy(true)
    setError('')
    const res = await saveMyGraduationYears({ firstSetYear: Number(from), lastSetYear: Number(to) })
    setBusy(false)
    if (res.error) setError(res.error.message)
    else refreshProfile()
  }

  const unchanged = !!saved && String(saved.from) === from && String(saved.to) === to

  return (
    <section className="sp-card sp-gy" aria-labelledby={`${ids}-title`}>
      <h2 id={`${ids}-title`} className="sp-card__title">
        Graduation sets
      </h2>
      <p className="sc-hint">Givers choose their set from these years when they fund one of your projects.</p>
      <div className="sp-years">
        <div className="sc-field">
          <span id={`${ids}-from`} className="sp-label">
            First year
          </span>
          <Dropdown variant="field" labelId={`${ids}-from`} options={options} value={from} onChange={setFrom} placeholder="Year" />
        </div>
        <div className="sc-field">
          <span id={`${ids}-to`} className="sp-label">
            Last year
          </span>
          <Dropdown variant="field" labelId={`${ids}-to`} options={options} value={to} onChange={setTo} placeholder="Year" />
        </div>
      </div>
      {saved ? (
        <p className="sc-hint" role="status">
          Givers see {setLabel(saved.to)} back to {setLabel(saved.from)}.
        </p>
      ) : (
        <p className="sc-notice">No years set yet, so givers can’t pick a graduation set.</p>
      )}
      {error && (
        <p className="sc-alert" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="sc-btn sc-btn--outline sp-years__save" onClick={save} disabled={busy || unchanged}>
        {busy ? 'Saving…' : 'Save years'}
      </button>
    </section>
  )
}
