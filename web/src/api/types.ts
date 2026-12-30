// Response shapes from the Alumni Fund API reference. Money is in naira
// (the API converts from kobo).

export type PlatformStats = {
  totalRaised: number
  schoolsHelped: number
  projectCount: number
}

export type UrgentProject = {
  id: string
  slug: string
  title: string
  schoolName: string
  location: string
  coverImageUrl: string
  daysLeft: number
  percentFunded: number
}

// The reference lists searchProjects items as "[project card]" without
// fields; these are the fields the "Make a difference today" card shows.
export type ProjectCard = UrgentProject & {
  headline: string
  pitch: string
  categoryId: string
  categoryName: string
  priority: 'urgent' | 'high_impact' | null
  isSchoolVerified: boolean
  totalRaised: number
  targetAmount: number
}

/**
 * Order of the "Make a difference today" list. Not yet in the reference:
 * sent as ?sort= on GET /public/projects; the API should default to
 * most_urgent (closest end date first).
 */
export type ProjectSort = 'most_urgent' | 'most_funded' | 'least_funded'

export type ProjectSearchFilters = {
  search?: string
  location?: string
  /** the category's name, e.g. "Infrastructure" (decided) */
  category?: string
  sort?: ProjectSort
  page?: number
  /** cards per page; differs by screen size (decided). Not in the reference: see the changes doc. */
  pageSize?: number
}

export type ProjectSearchResult = {
  items: ProjectCard[]
  total: number
  page: number
}

export type RecentDonation = {
  displayName: string
  schoolName: string
  amount: number
  // Shown in the design ("In memory of Mr John") but not yet in the
  // reference's response for fetchRecentPublicDonations.
  dedication?: string
}

export type ProjectCategory = { id: string; name: string }

// Help and Terms pages

export type SitePageSlug = 'help' | 'terms'
export type SitePageSection = { title: string; body: string }

/** GET /public/pages/:slug; `body` is Markdown, `updatedAt` is null until first saved */
export type SitePage = { slug: SitePageSlug; sections: SitePageSection[]; updatedAt: string | null }

// Project details (fetchProjectById / fetchProjectBySlug)

/** From uploadProjectMedia: schools can upload photos and videos. */
export type ProjectMedia = {
  id?: string
  url: string
  type: 'image' | 'video'
}

export type ProjectSchool = {
  id?: string
  name: string
  // In the design, not yet in the reference:
  isVerified?: boolean
  pupilCount?: number
  /** e.g. "Public primary school" */
  kind?: string
  /**
   * The "Graduation set" dropdown on the contribute page, newest first, built
   * from the school's timeframe. Comes with the project (decided); empty when
   * the school hasn't set one. Not in the reference: see the changes doc.
   */
  graduationSets?: GraduationSet[]
}

/**
 * The reference gives { id, title, school, location, story, media[],
 * targetAmount, totalRaised, donorCount, endDate, status } without saying
 * how `school` and `media` items are shaped, so the page also accepts a
 * plain school name and plain image URLs. The optional fields after the
 * blank line are shown in the design but not yet in the reference; the page
 * leaves out whatever is missing.
 */
export type ProjectDetail = {
  id: string
  title: string
  school: ProjectSchool | string
  location: string
  /** Paragraphs separated by a blank line. */
  story: string
  media: (ProjectMedia | string)[]
  targetAmount: number
  totalRaised: number
  donorCount: number
  /** What can still be pledged: the target less money received and pledged. Not in the reference. */
  amountRemaining?: number
  /** ISO date the campaign closes. */
  endDate: string
  status: string

  slug?: string
  headline?: string
  categoryName?: string
  priority?: 'urgent' | 'high_impact' | null
  /** Heading above the story, e.g. "Keep the rain out. Let learning in." */
  storyTitle?: string
  /** Line under the photos. */
  tagline?: string
  impact?: { value: string; label: string }[]
  launchedAt?: string
  budgetReviewedAt?: string
  budgetDocument?: { url: string; sizeBytes?: number }
}

export type BudgetItem = {
  item: string
  quantity: number
  /** the price of one item, in naira (decided); the line total is quantity × cost */
  cost: number
}

export type ProjectUpdate = {
  id: string
  title: string
  note: string
  /** e.g. "planning", "milestone" */
  status: string
  media: (ProjectMedia | string)[]
  publishedAt: string
  // In the design, not yet in the reference:
  authorName?: string
  /** e.g. "Headteacher", "Alumni committee" */
  authorRole?: string
}

/** Anonymous givers come back as "Anonymous Supporter". */
export type Supporter = {
  displayName: string
  affiliation: string | null
  amount: number
  createdAt: string
}

export type CurrentUser = {
  id: string
  email: string
  username: string | null
  role: 'school' | 'admin'
  schoolId: string | null
}

// Contribute, 4 steps (public). A contribution is a pledge: no money moves
// through Alumni Fund; the school emails the giver its account details.

/** fetchContributionSummary: the Step 1 project card and amount limits. */
export type ContributionSummary = {
  title: string
  schoolName: string
  isSchoolVerified: boolean
  percentFunded: number
  amountRemaining: number
  minimumAmount: number
}

/** One entry in ProjectSchool.graduationSets, e.g. "’04 Set". */
export type GraduationSet = { id: string; label: string }

/**
 * PATCH /schools/me body: the years a school's alumni graduated in, set on
 * School Profile (decided: the graduation sets come from this timeframe).
 * Saved straight away, no approval. Not in the reference.
 */
export type GraduationYearsInput = { firstSetYear: number; lastSetYear: number }

export type ContributionVisibility = 'public' | 'anonymous'

/** What createContribution sends. */
export type NewContribution = {
  projectId: string
  amount: number
  isFullRemaining: boolean
  visibility: ContributionVisibility
  /** Public pledges only: anonymous givers aren't asked for a name. */
  fullName?: string
  graduationSetId: string | null
  receiptEmail: string
  /** In the reference; the design has no phone field, so it isn't sent. */
  phone?: string
  dedication?: string
}

/** fetchContributionReceipt, and the `receipt` createContribution returns. */
export type ContributionReceipt = {
  /** e.g. "T123D3RY8IFN2" */
  reference: string
  amount: number
  /** The supporter's name, or "Anonymous Supporter". */
  visibleAs: string
  projectTitle: string
  schoolName: string
  /** 'pledged' | 'received' | 'cancelled' */
  status: string
  createdAt: string
}

export type CreatedContribution = {
  contributionId: string
  reference: string
  receipt?: ContributionReceipt
}

/**
 * trackProjectShare's `channel`. The reference lists WhatsApp, Instagram,
 * Facebook, X and copy link without giving the values.
 */
export type ShareChannel = 'whatsapp' | 'instagram' | 'facebook' | 'x' | 'copy_link'

// ---------------------------------------------------------------------------
// Schools: sign-in, registration and the /schools/me screens.
// Shapes follow the reference; anything the reference doesn't list is marked
// and logged in docs/api-document-changes.md.

export type SchoolType = 'private' | 'public'

/** registerSchool sends exactly the reference's fields. */
export type NewSchoolRegistration = {
  schoolType: SchoolType
  name: string
  username: string
  email: string
  /** +234 format */
  phone: string
  registrationNumber: string
  address: string
  password: string
  contactPersonName: string
  contactPersonRole: string
}

/** The Supabase session Express returns; React stores it with setSession. */
export type AuthSession = { access_token: string; refresh_token: string }

export type RegisteredSchool = { schoolId: string; session: AuthSession }

/** Not listed in the reference: the frontend uses these three. */
export type SchoolDocType = 'accreditation' | 'proof_of_address' | 'registration_certificate'

export type SchoolDocument = { id: string; docType: SchoolDocType; fileName: string; size: number }

export type VerificationStatus = 'pending' | 'approved' | 'changes_requested' | 'declined'

export type MyVerificationStatus = { status: VerificationStatus; reviewerNote: string | null }

export type SchoolLogin = { schoolName: string; identifier: string; password: string }

export type MySchoolDashboard = {
  completedProjects: number
  activeProjects: number
  totalReceived: number
  totalPledged: number
  donorCount: number
}

export type ProjectStatus = 'draft' | 'pending_review' | 'changes_requested' | 'active' | 'completed' | 'declined'

/** One row of fetchMyProjects. */
export type MyProjectSummary = {
  id: string
  title: string
  status: ProjectStatus
  totalReceived: number
  totalPledged: number
  targetAmount: number
  donorCount: number
  daysLeft: number | null
}

export type MyProjectMedia = { id: string; url: string; type: 'image' | 'video' }

export type MyProjectUpdate = { id: string; title: string; note: string; publishedAt: string }

/**
 * fetchMyProjectById: "project with media[], budgetItems[], updates[],
 * reviewerNote". The project fields are the `projects` columns plus the
 * fetchMyProjects totals.
 */
export type MyProject = MyProjectSummary & {
  /** For the share links once the project is live. */
  slug: string
  categoryId: string | null
  pitch: string
  /** ISO date, YYYY-MM-DD */
  targetCompletionDate: string | null
  media: MyProjectMedia[]
  budgetItems: BudgetItem[]
  updates: MyProjectUpdate[]
  reviewerNote: string | null
}

export type ProjectDraftDetails = {
  title: string
  categoryId: string | null
  targetAmount: number
  targetCompletionDate: string | null
  pitch: string
}

export type CreatedProjectDraft = { projectId: string; status: 'draft' }

export type SavedBudget = { items: BudgetItem[]; total: number }

export type QuickStatus = 'foundation_laid' | 'work_started' | 'equipment_delivered' | 'completed'

export type NewProjectUpdate = {
  quickStatus: QuickStatus
  note: string
  mediaIds: string[]
  notifyDonors: boolean
}

export type CreatedProjectUpdate = { updateId: string; publishedAt: string }

export type UploadedMedia = { id: string; url: string }

export type ContributionStatus = 'pledged' | 'received' | 'cancelled'

export type MyDonation = {
  contributionId: string
  reference: string
  /** The giver's name, or "Anonymous Supporter". */
  displayName: string
  /** e.g. "Class of ’15"; null for anonymous gifts. */
  classSet: string | null
  status: ContributionStatus
  amount: number
  date: string
}

export type MyDonationsPage = { items: MyDonation[]; total: number }

export type MyDonor = {
  donorKey: string
  name: string
  classSet: string | null
  totalGiven: number
  lastGiftAt: string
  /** Decided: every giver can be emailed, so `canContact` is no longer used. */
  canContact?: boolean
  /** Not in the reference: the giver's latest pledge, so the mail button can open it in the Inbox. */
  lastContributionId?: string
}

export type ProjectDonor = {
  contributionId: string
  name: string
  /** Email is the only way a school contacts a giver; the reference's `phone` is left out. */
  email: string | null
  amount: number
  date: string
  status: ContributionStatus
  isAnonymous: boolean
}

export type ContactPerson = { fullName: string; role: string; email: string; phone: string }

export type MySchoolProfile = {
  name: string
  logoUrl: string | null
  address: string
  contactPerson: ContactPerson
  status: VerificationStatus
  /** Not in the reference: the school's latest change request, or null. */
  latestChangeRequest: SchoolChangeRequest | null
  /** Not in the reference: the timeframe its graduation sets come from; both null until set. */
  firstSetYear: number | null
  lastSetYear: number | null
}

/** A detail a school can ask to change on its Profile. */
export type SchoolDetailField = 'name' | 'address' | 'contactName' | 'contactRole' | 'email' | 'phone'

/**
 * POST /schools/me/change-requests. Not in the reference: every detail
 * change waits for the admin, not only the name (replaces PATCH /schools/me
 * and POST /schools/me/name-change-requests).
 */
export type SchoolDetailsChangeInput = {
  name?: string
  address?: string
  contactPerson?: Partial<ContactPerson>
  reason: string
}

export type SchoolChangeRequest = {
  requestId: string
  status: 'pending' | 'approved' | 'declined'
  createdAt: string
  reason: string
  changes: { field: SchoolDetailField; from: string; to: string }[]
  /** the admin's note when the request was declined */
  adminNote: string | null
}

export type InboxFilter = 'all' | 'to_email' | ContributionStatus

export type InboxItem = {
  contributionId: string
  reference: string
  projectTitle: string
  donorDisplayName: string
  amount: number
  status: ContributionStatus
  lastEmailPreview: string | null
  lastEmailAt: string | null
  emailsSent: number
  /** Not in the reference: when the pledge was made, for rows with no email yet. */
  createdAt?: string
}

export type InboxPage = { items: InboxItem[]; total: number }

export type DeliveryStatus = 'sent' | 'delivered' | 'opened' | 'bounced' | 'failed'

export type PledgeEmail = { id: string; subject: string; body: string; sentAt: string; deliveryStatus: DeliveryStatus }

export type PledgeDetail = {
  receipt: {
    reference: string
    amount: number
    projectTitle: string
    donorDisplayName: string
    dedication: string | null
    createdAt: string
    /** Not in the reference: needed to show "Mark as received" only while pledged. */
    status?: ContributionStatus
  }
  emails: PledgeEmail[]
}

export type NewDonorEmail = { subject: string; body: string }
