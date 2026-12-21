import type { ContributionStatus, NoteKind, ProjectStatus, SchoolDetailField, SchoolDocType, SchoolStatus } from '../api'

/** ₦48,350,000 */
export const naira = (amount: number) => `₦${Math.round(amount).toLocaleString('en-NG')}`

/** ₦248.6M, ₦5.12M, ₦850K */
export function nairaShort(amount: number) {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000_000) return `₦${trim(amount / 1_000_000_000)}B`
  if (abs >= 1_000_000) return `₦${trim(amount / 1_000_000)}M`
  if (abs >= 1_000) return `₦${trim(amount / 1_000)}K`
  return naira(amount)
}
const trim = (n: number) => (n >= 100 ? n.toFixed(1) : n.toFixed(2)).replace(/\.?0+$/, '')

/** 3,481 */
export const count = (n: number) => n.toLocaleString('en-NG')

/** 4 Nov 2026 */
export const date = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

/** 4 Nov */
export const dayMonth = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

/** 4 Nov 2026, 14:05 */
export const dateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : ''

/** Today as YYYY-MM-DD in local time, for date inputs. */
export function todayInput() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** 1.2 MB, 640 KB */
export function fileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/** "PDF" from "registration-certificate.pdf" */
export const fileKind = (fileName: string) => (fileName.split('.').pop() ?? '').toUpperCase()

/** "AB" from "Admin Bello", "AD" from "admin@…" */
export function initials(name: string) {
  const words = name.split(/[\s@._-]+/).filter(Boolean)
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

// Status labels and badge colours. Tones match the badge classes in
// components/AdminLayout.css: amber, green, red, blue, grey.

export type Tone = 'amber' | 'green' | 'red' | 'blue' | 'grey'

export const schoolStatus: Record<SchoolStatus, { label: string; tone: Tone }> = {
  pending: { label: 'Pending', tone: 'amber' },
  approved: { label: 'Approved', tone: 'green' },
  changes_requested: { label: 'Changes requested', tone: 'blue' },
  declined: { label: 'Rejected', tone: 'red' },
}

export const projectStatus: Record<ProjectStatus, { label: string; tone: Tone }> = {
  draft: { label: 'Draft', tone: 'grey' },
  pending_review: { label: 'Pending', tone: 'amber' },
  changes_requested: { label: 'Edits requested', tone: 'blue' },
  active: { label: 'Published', tone: 'green' },
  completed: { label: 'Completed', tone: 'green' },
  declined: { label: 'Declined', tone: 'red' },
}

export const contributionStatus: Record<ContributionStatus, { label: string; tone: Tone }> = {
  pledged: { label: 'Pledged', tone: 'amber' },
  received: { label: 'Received', tone: 'green' },
  cancelled: { label: 'Cancelled', tone: 'red' },
}

export const noteKind: Record<NoteKind, string> = {
  follow_up: 'Follow-up',
  satisfaction: 'Satisfaction',
  call: 'Call',
  email: 'Email',
  site_visit: 'Site visit',
}

export const detailFieldLabel: Record<SchoolDetailField, string> = {
  name: 'School name',
  address: 'Address',
  contactName: 'Contact person',
  contactRole: 'Contact’s role',
  email: 'Email',
  phone: 'Phone',
}

/** +2348012345678 → +234 801 234 5678 */
export const phone = (value: string) => value.replace(/^\+234(\d{3})(\d{3})(\d{4})$/, '+234 $1 $2 $3')

export const docTypeLabel: Record<SchoolDocType, string> = {
  registration_certificate: 'Registration certificate',
  accreditation: 'Accreditation',
  proof_of_address: 'Proof of address',
}
