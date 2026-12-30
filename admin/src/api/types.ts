// Response shapes from the Alumni Fund API reference (admin functions).
// Money is in naira (the API converts from kobo). Dates are ISO strings.
// Fields marked "not in the API document" are listed in
// docs/api-document-changes.md.

export type CurrentUser = {
  id: string
  email: string
  username: string | null
  role: 'school' | 'admin'
  schoolId: string | null
}

// Two-step sign-in (fetchMfaStep, startMfaEnrollment)

export type MfaStep =
  /** this session has passed the second step */
  | { kind: 'done' }
  /** the admin has an authenticator app set up: ask for its code */
  | { kind: 'verify'; factorId: string }
  /** no authenticator app yet: set one up first */
  | { kind: 'enroll' }

export type MfaEnrollment = {
  factorId: string
  /** an SVG data URL of the QR code to scan */
  qrCode: string
  /** the same key as text, for apps that can't scan */
  secret: string
}

// Admin overview

/** GET /admin/stats */
export type AdminOverviewStats = {
  totalReceived: number
  receivedThisMonth: number
  totalPledged: number
  activeProjects: number
  projectsThisMonth: number
  pendingSchools: number
  pendingProjects: number
}

/** GET /admin/attention */
export type AdminAttentionItems = {
  total: number
  schoolVerifications: number
  projectApprovals: number
  pledgeFollowUps: number
  receivedThisWeek: number
}

// School verification

/** schools.status */
export type SchoolStatus = 'pending' | 'approved' | 'changes_requested' | 'declined'

/** GET /admin/schools?status= (empty = all) */
export type SchoolListItem = {
  id: string
  name: string
  city: string
  registeredAt: string
  status: SchoolStatus
}

export type SchoolDocType = 'accreditation' | 'proof_of_address' | 'registration_certificate'

export type SchoolDocument = {
  id: string
  docType: SchoolDocType
  fileName: string
  /** bytes */
  size: number
  isValid: boolean
}

/** GET /admin/schools/:schoolId */
export type SchoolForVerification = {
  school: {
    id: string
    name: string
    /** not in the API document's response, but a column of schools */
    schoolType: 'private' | 'public'
    registrationNumber: string
    address: string
    city: string
    email: string
    phone: string
    status: SchoolStatus
    registeredAt: string
    /** the last note sent with a decision (schools.reviewer_note) */
    reviewerNote: string | null
  }
  contactPerson: { name: string; role: string }
  documents: SchoolDocument[]
}

/** A school detail that changes only once an admin approves it. */
export type SchoolDetailField = 'name' | 'address' | 'contactName' | 'contactRole' | 'email' | 'phone'

/**
 * GET /admin/school-change-requests. Not in the API document's shape: every
 * detail change waits for approval, not only the name, so each request lists
 * its changes with the current and the asked-for value.
 */
export type SchoolChangeRequest = {
  id: string
  schoolId: string
  schoolName: string
  createdAt: string
  /** the school's reason; needed for a name change */
  reason: string | null
  changes: { field: SchoolDetailField; from: string; to: string }[]
}

// Project moderation

/** projects.status */
export type ProjectStatus =
  | 'draft'
  | 'pending_review'
  | 'changes_requested'
  | 'active'
  | 'completed'
  | 'declined'

/** GET /admin/projects?status=pending_review */
export type ModerationListItem = {
  id: string
  title: string
  schoolName: string
  targetAmount: number
  submittedAt: string
  status: ProjectStatus
}

/** The checklist keys the review screen saves (see the changes document). */
export type ReviewCheckKey =
  | 'costsReasonable'
  | 'totalMatchesTarget'
  | 'pitchClear'
  | 'mediaQuality'
  | 'noMisleadingClaims'
  | 'completionDateRealistic'
  | 'schoolInGoodStanding'

export type ReviewChecks = Partial<Record<ReviewCheckKey, boolean>>

export type BudgetItem = { id: string; item: string; quantity: number; unitCost: number }

export type ProjectMedia = { id: string; url: string; type: 'image' | 'video' }

/** GET /admin/projects/:projectId */
export type ProjectForReview = {
  project: {
    id: string
    title: string
    pitch: string
    category: string
    targetAmount: number
    targetCompletionDate: string | null
    status: ProjectStatus
    submittedAt: string | null
  }
  budgetItems: BudgetItem[]
  budgetTotal: number
  media: ProjectMedia[]
  school: { id: string; name: string; status: SchoolStatus }
  checklist: { checks: ReviewChecks; note: string | null }
}

// Transactions (pledges and receipts)

export type ContributionStatus = 'pledged' | 'received' | 'cancelled'

export type TransactionListItem = {
  id: string
  reference: string
  projectTitle: string
  schoolName: string
  amount: number
  date: string
  status: ContributionStatus
  receiptSentAt: string | null
}

/** GET /admin/transactions?status=&page= */
export type TransactionPage = {
  totalReceived: number
  totalPledged: number
  items: TransactionListItem[]
  total: number
}

/** GET /admin/transactions/:contributionId */
export type TransactionDetail = {
  reference: string
  projectTitle: string
  amount: number
  status: ContributionStatus
  receiptSentAt: string | null
  receivedAt: string | null
  /** why it is not settled yet, or why it was cancelled */
  reasons: string | null
  /** not in the API document's response; shown on the card */
  schoolName?: string
  date?: string
}

// Project categories

/** GET /admin/categories; also what adding and renaming return */
export type AdminCategory = { id: string; name: string; projectCount: number }

// Help and Terms pages

export type SitePageSlug = 'help' | 'terms'
export type SitePageSection = { title: string; body: string }

/** GET /public/pages/:slug; `body` is Markdown, `updatedAt` is null until first saved */
export type SitePage = { slug: SitePageSlug; sections: SitePageSection[]; updatedAt: string | null }

// Notes and follow-ups

export type NoteKind = 'follow_up' | 'satisfaction' | 'call' | 'email' | 'site_visit'
export type NoteFilter = 'all' | 'follow_up_due' | 'done'

/** GET /admin/notes?filter= */
export type AdminNote = {
  id: string
  subjectName: string
  kind: NoteKind
  body: string
  followUpDate: string | null
  isDone: boolean
  authorName: string
  createdAt: string
}

/** GET /admin/note-subjects?search= */
export type NoteSubject = { type: 'school' | 'donor'; id: string; name: string }

export type NewAdminNote = {
  subjectType: NoteSubject['type']
  subjectId: string
  kind: NoteKind
  body: string
  followUpDate: string | null
}
