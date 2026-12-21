import { useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Link, useNavigate } from 'react-router'
import { checkUsernameAvailable, registerSchool, uploadSchoolDocuments, type SchoolType } from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { useDebounced } from '../../lib/useDebounced'
import { EMAIL, missingDocsMessage, toE164Nigeria } from '../../lib/schoolStatus'
import { SchoolAuthPage } from '../../components/SchoolLayout'
import { PasswordInput } from './PasswordInput'
import { DocumentPicker, type PickedDocument } from './DocumentPicker'
import arrowRightWhite from '../../assets/figma/arrow-right-white.svg'
import './School.css'

type Field =
  | 'name'
  | 'registrationNumber'
  | 'address'
  | 'username'
  | 'email'
  | 'phone'
  | 'password'
  | 'contactPersonName'
  | 'contactPersonRole'
  | 'documents'

const USERNAME = /^[a-z0-9_.]{3,30}$/

/**
 * "Register as School" (iPhone 19, desktop Register). The design's single
 * "Contact" and "Official contact person" fields are split into the
 * reference's username, email, phone, contact person name and role.
 */
export function SchoolRegister() {
  const navigate = useNavigate()
  const ids = useId()
  const [schoolType, setSchoolType] = useState<SchoolType>('private')
  const [values, setValues] = useState<Record<Exclude<Field, 'documents'>, string>>({
    name: '',
    registrationNumber: '',
    address: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    contactPersonName: '',
    contactPersonRole: '',
  })
  const [documents, setDocuments] = useState<PickedDocument[]>([])
  const [attempted, setAttempted] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [busy, setBusy] = useState(false)
  const fieldRefs = useRef<Partial<Record<Field, HTMLElement | null>>>({})

  const set = (f: keyof typeof values) => (v: string) => setValues((prev) => ({ ...prev, [f]: v }))

  const username = values.username.trim().toLowerCase()
  const debouncedUsername = useDebounced(username, 400)
  const availability = useApi(
    () =>
      USERNAME.test(debouncedUsername)
        ? checkUsernameAvailable(debouncedUsername)
        : Promise.resolve({ data: null, error: null }),
    [debouncedUsername],
  )
  const checking = USERNAME.test(username) && (username !== debouncedUsername || availability.loading)
  const taken = username === debouncedUsername && availability.data?.available === false

  const phone = toE164Nigeria(values.phone)
  const errors: Partial<Record<Field, string>> = {}
  if (!values.name.trim()) errors.name = 'Enter the school’s name.'
  if (!values.registrationNumber.trim()) errors.registrationNumber = 'Enter the registration number.'
  if (!values.address.trim()) errors.address = 'Enter the school’s address.'
  if (!USERNAME.test(username)) errors.username = 'Use 3–30 lowercase letters, numbers, dots or underscores.'
  else if (taken) errors.username = 'That username is taken. Try another.'
  if (!EMAIL.test(values.email.trim())) errors.email = 'Enter the school’s email address.'
  if (!phone) errors.phone = 'Enter a Nigerian phone number, e.g. 0803 000 0000.'
  if (values.password.length < 8) errors.password = 'Use at least 8 characters.'
  if (!values.contactPersonName.trim()) errors.contactPersonName = 'Enter the contact person’s full name.'
  if (!values.contactPersonRole.trim()) errors.contactPersonRole = 'Enter their role, e.g. Principal.'
  // Decided: all three documents in the design are required.
  if (missingDocsMessage(documents)) errors.documents = missingDocsMessage(documents)
  const shown = (f: Field) => (attempted ? errors[f] : undefined)
  const errorId = (f: Field) => `${ids}-${f}-error`

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    setSubmitError('')
    const order: Field[] = [
      'name',
      'registrationNumber',
      'address',
      'username',
      'email',
      'phone',
      'password',
      'contactPersonName',
      'contactPersonRole',
      'documents',
    ]
    const first = order.find((f) => errors[f])
    if (first || checking) {
      if (first) fieldRefs.current[first]?.focus()
      return
    }
    setBusy(true)
    const res = await registerSchool({
      schoolType,
      name: values.name.trim(),
      username,
      email: values.email.trim(),
      phone: phone!,
      registrationNumber: values.registrationNumber.trim(),
      address: values.address.trim(),
      password: values.password,
      contactPersonName: values.contactPersonName.trim(),
      contactPersonRole: values.contactPersonRole.trim(),
    })
    if (res.error) {
      setBusy(false)
      setSubmitError(res.error.message)
      return
    }
    // The account exists now; a failed upload can be retried on the next page.
    const upload = await uploadSchoolDocuments(documents.map(({ file, docType }) => ({ file, docType })))
    setBusy(false)
    navigate(paths.schoolVerification, { replace: true, state: { documentsFailed: !!upload.error } })
  }

  const text = (f: Exclude<Field, 'documents' | 'password'>, label: string, props: Partial<InputHTMLAttributes<HTMLInputElement>> = {}, hint?: string) => (
    <div className="sr-field">
      <label className="sr-label" htmlFor={`${ids}-${f}`}>
        {label}
      </label>
      <input
        ref={(el) => {
          fieldRefs.current[f] = el
        }}
        id={`${ids}-${f}`}
        className="sr-input"
        value={values[f]}
        onChange={(e) => set(f)(e.target.value)}
        aria-invalid={!!shown(f) || undefined}
        aria-describedby={[hint ? `${ids}-${f}-hint` : '', shown(f) ? errorId(f) : ''].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      {hint && (
        <p id={`${ids}-${f}-hint`} className="sc-hint">
          {hint}
        </p>
      )}
      {shown(f) && (
        <p id={errorId(f)} className="sc-error">
          {shown(f)}
        </p>
      )}
    </div>
  )

  return (
    <SchoolAuthPage title="Register as School" backTo={paths.home}>
      <form className="sr-form" onSubmit={submit} noValidate>
        <h2 className="sr-heading">Enter your school details</h2>
        <p className="sr-lead" id={`${ids}-type`}>
          Select Type of school
        </p>
        <div className="sc-toggle" role="group" aria-labelledby={`${ids}-type`}>
          {(['private', 'public'] as const).map((t) => (
            <button key={t} type="button" className="sc-toggle__option" aria-pressed={schoolType === t} onClick={() => setSchoolType(t)}>
              {t === 'private' ? 'Private' : 'Public'}
            </button>
          ))}
        </div>

        {text('name', 'School Name', { placeholder: 'Makoko', autoComplete: 'organization' })}
        {text('registrationNumber', 'Registration number', { placeholder: 'RC-0000000' })}
        {text('address', 'School primary address', { placeholder: '6 Jokinjo street', autoComplete: 'street-address' })}
        {text(
          'username',
          'Username',
          { placeholder: 'makokosecondary', autoCapitalize: 'none', autoComplete: 'username', spellCheck: false },
          checking
            ? 'Checking…'
            : USERNAME.test(username) && availability.data?.available
              ? 'Available. You can log in with it.'
              : 'You can log in with this, your email or your phone number.',
        )}
        {text('email', 'School email', { type: 'email', placeholder: 'principal@school.ng', autoComplete: 'email' })}
        {text('phone', 'Phone number', { type: 'tel', placeholder: '0803 000 0000', autoComplete: 'tel' })}

        <div className="sr-field">
          <label className="sr-label" htmlFor={`${ids}-password`}>
            Password
          </label>
          <PasswordInput
            id={`${ids}-password`}
            className="sr-input"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={values.password}
            onChange={set('password')}
            invalid={!!shown('password')}
            describedBy={shown('password') ? errorId('password') : undefined}
          />
          {shown('password') && (
            <p id={errorId('password')} className="sc-error">
              {shown('password')}
            </p>
          )}
        </div>

        <fieldset className="sr-group">
          <legend className="sr-label">Official contact person</legend>
          <div className="sr-pair">
            {text('contactPersonName', 'Full name', { placeholder: 'Mrs. Adaeze Okafor', autoComplete: 'name' })}
            {text('contactPersonRole', 'Role', { placeholder: 'Principal, General admissions' })}
          </div>
        </fieldset>

        <DocumentPicker
          documents={documents}
          onChange={setDocuments}
          error={shown('documents')}
          errorId={errorId('documents')}
          inputRef={(el) => {
            fieldRefs.current.documents = el
          }}
        />

        {submitError && (
          <p className="sc-alert" role="alert">
            {submitError}
          </p>
        )}

        <button type="submit" className="sr-submit" disabled={busy}>
          {busy ? 'Registering…' : 'Register'}
          {!busy && <img src={arrowRightWhite} width={18} height={18} alt="" />}
        </button>
        <p className="sr-switch">
          Already registered? <Link to={paths.schoolLogin}>Log in</Link>
        </p>
      </form>
    </SchoolAuthPage>
  )
}
