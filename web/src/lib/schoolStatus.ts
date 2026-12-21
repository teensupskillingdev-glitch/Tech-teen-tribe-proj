import type { ContributionStatus, MyProjectSummary, QuickStatus, SchoolDocType } from '../api'

/**
 * The badge a project shows on the school screens. The design's "Fully
 * Funded" isn't a project status in the reference: it is an active project
 * whose received total has reached the target.
 */
export function projectBadge(p: Pick<MyProjectSummary, 'status' | 'totalReceived' | 'targetAmount'>) {
  switch (p.status) {
    case 'draft':
      return { label: 'Draft', tone: 'draft' }
    case 'pending_review':
      return { label: 'Pending Admin Approval', tone: 'pending' }
    case 'changes_requested':
      return { label: 'Changes requested', tone: 'pending' }
    case 'active':
      return p.targetAmount > 0 && p.totalReceived >= p.targetAmount
        ? { label: 'Fully Funded', tone: 'funded' }
        : { label: 'Active', tone: 'active' }
    case 'completed':
      return { label: 'Completed', tone: 'completed' }
    case 'declined':
      return { label: 'Declined', tone: 'declined' }
    default:
      return { label: String(p.status), tone: 'draft' }
  }
}

export const contributionLabel: Record<ContributionStatus, string> = {
  pledged: 'Pledged',
  received: 'Received',
  cancelled: 'Cancelled',
}

export const quickStatuses: { value: QuickStatus; label: string }[] = [
  { value: 'foundation_laid', label: 'Foundation laid' },
  { value: 'equipment_delivered', label: 'Equipment delivered' },
  { value: 'work_started', label: 'Work started' },
  { value: 'completed', label: 'Completed' },
]

/** Projects a school can still change: drafts and ones sent back by an admin. */
export const isEditable = (status: string) => status === 'draft' || status === 'changes_requested'

/** "29 Nov", or "29 Nov 2025" when not this year. */
export function dayMonth(iso: string) {
  const d = new Date(iso)
  const sameYear = d.getFullYear() === new Date().getFullYear()
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
}

/** "11:40" today, otherwise "1 Dec". */
export function inboxTime(iso: string) {
  const d = new Date(iso)
  const today = new Date()
  return d.toDateString() === today.toDateString()
    ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : dayMonth(iso)
}

/** "12 Dec, 09:15" */
export const dateTime = (iso: string) =>
  `${dayMonth(iso)}, ${new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`

/** "0803 000 0000" or "+234 803…" → "+2348030000000"; null if it isn't a Nigerian number. */
export function toE164Nigeria(raw: string) {
  const digits = raw.replace(/[^\d+]/g, '')
  if (/^\+234\d{10}$/.test(digits)) return digits
  if (/^234\d{10}$/.test(digits)) return `+${digits}`
  if (/^0\d{10}$/.test(digits)) return `+234${digits.slice(1)}`
  return null
}

/** Any Nigerian number → +234 803 000 0000, for showing. */
export function formatPhone(raw: string) {
  const e164 = toE164Nigeria(raw)
  return e164 ? e164.replace(/^\+234(\d{3})(\d{3})(\d{4})$/, '+234 $1 $2 $3') : raw
}

/**
 * Decided: every school uploads all three documents listed in the design.
 * (The design's "Bank verification" was dropped.)
 */
export const schoolDocTypes: { value: SchoolDocType; label: string }[] = [
  { value: 'registration_certificate', label: 'Registration certificate' },
  { value: 'accreditation', label: 'Accreditation' },
  { value: 'proof_of_address', label: 'Proof of address' },
]

/** The required document types not yet among `docs`. */
export const missingDocTypes = (docs: { docType: SchoolDocType }[]) =>
  schoolDocTypes.filter((t) => !docs.some((d) => d.docType === t.value))

/** "Add your Accreditation and Proof of address." or '' when none is missing. */
export function missingDocsMessage(docs: { docType: SchoolDocType }[]) {
  const missing = missingDocTypes(docs).map((t) => t.label)
  if (missing.length === 0) return ''
  const list = missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}`
  return `Upload all three documents. Still missing: ${list}.`
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Decided: updates only on live projects. Drafts and projects waiting for,
 * or refused, approval (pending_review, changes_requested, declined) can't
 * have them.
 */
export const canPostUpdate = (status: string) => status === 'active' || status === 'completed'
