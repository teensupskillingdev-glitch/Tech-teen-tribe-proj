// web/: the public, contribution, auth and school functions from the Alumni
// Fund API reference (the admin functions live in admin/). Screens import only
// from here and never read Supabase tables. Each function returns mock data
// until its feature is listed in VITE_LIVE_FEATURES (or VITE_USE_MOCKS is not
// "true"), so no screen changes when a feature goes live.
import { supabase } from '../lib/supabase'
import { request, toQuery, type ApiResult } from './client'
import * as mocks from './mocks'
import * as schoolMocks from './schoolMocks'
import type {
  BudgetItem,
  ContributionReceipt,
  ContributionSummary,
  CreatedContribution,
  GraduationYearsInput,
  NewContribution,
  ShareChannel,
  CurrentUser,
  PlatformStats,
  ProjectDetail,
  ProjectUpdate,
  Supporter,
  ProjectCategory,
  SitePage,
  SitePageSlug,
  ProjectSearchFilters,
  ProjectSearchResult,
  RecentDonation,
  UrgentProject,
  AuthSession,
  CreatedProjectDraft,
  CreatedProjectUpdate,
  DeliveryStatus,
  InboxFilter,
  InboxPage,
  MyDonationsPage,
  MyDonor,
  MyProject,
  MyProjectMedia,
  MyProjectSummary,
  MyProjectUpdate,
  MySchoolDashboard,
  MySchoolProfile,
  MyVerificationStatus,
  NewDonorEmail,
  NewProjectUpdate,
  NewSchoolRegistration,
  PledgeDetail,
  ProjectDonor,
  ProjectDraftDetails,
  ProjectStatus,
  RegisteredSchool,
  SavedBudget,
  SchoolDocType,
  SchoolDocument,
  SchoolLogin,
  SchoolChangeRequest,
  SchoolDetailsChangeInput,
  UploadedMedia,
} from './types'

export type * from './types'
export type { ApiError, ApiResult } from './client'

type Feature = 'public' | 'contributions' | 'auth' | 'schools'

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
const live = (import.meta.env.VITE_LIVE_FEATURES ?? '').split(',').map((f: string) => f.trim())
const isLive = (feature: Feature) => !useMocks || live.includes(feature)
/** A mock that may fail, with the same 300 ms delay. */
const delayed = <T>(result: ApiResult<T>) =>
  new Promise<ApiResult<T>>((resolve) => setTimeout(() => resolve(result), 300))
const mock = <T>(data: T) =>
  new Promise<ApiResult<T>>((resolve) => setTimeout(() => resolve({ data, error: null }), 300))

// Sign-in

/** Who is signed in and their role; drives routing after login. */
export const fetchCurrentUser = (): Promise<ApiResult<CurrentUser>> =>
  isLive('auth') ? request<CurrentUser>('GET', '/me') : delayed(schoolMocks.currentUser())

/** "Sign out": ends the Supabase session in this browser (no Express route). */
export async function logout(): Promise<ApiResult<null>> {
  if (!isLive('auth')) {
    schoolMocks.signOut()
    return { data: null, error: null }
  }
  if (!supabase) return { data: null, error: null }
  const { error } = await supabase.auth.signOut()
  return error ? { data: null, error: { message: error.message, cause: error } } : { data: null, error: null }
}

// Home and Discover (public)

export const fetchPlatformStats = () =>
  isLive('public')
    ? request<PlatformStats>('GET', '/public/stats')
    : mock(mocks.platformStats)

export const fetchUrgentProjects = (limit = 6) =>
  isLive('public')
    ? request<UrgentProject[]>('GET', `/public/projects/urgent${toQuery({ limit })}`)
    : mock(mocks.urgentProjects(limit))

export const searchProjects = (filters: ProjectSearchFilters = {}) =>
  isLive('public')
    ? request<ProjectSearchResult>(
        'GET',
        `/public/projects${toQuery({
          search: filters.search,
          location: filters.location,
          category: filters.category,
          sort: filters.sort,
          page: filters.page,
          pageSize: filters.pageSize,
        })}`,
      )
    : mock(mocks.searchProjects(filters))

export const fetchRecentPublicDonations = (limit = 3) =>
  isLive('public')
    ? request<RecentDonation[]>('GET', `/public/contributions/recent${toQuery({ limit })}`)
    : mock(mocks.recentDonations(limit))

export const fetchProjectCategories = () =>
  isLive('public')
    ? request<ProjectCategory[]>('GET', '/public/categories')
    : mock(mocks.categories)

/** Help and Terms, written in the admin app. */
export const fetchSitePage = (slug: SitePageSlug) =>
  isLive('public') ? request<SitePage>('GET', `/public/pages/${slug}`) : mock(mocks.sitePages[slug])

// Project details (public)

const notFound = <T>(): Promise<ApiResult<T>> =>
  new Promise((resolve) =>
    setTimeout(() => resolve({ data: null, error: { message: 'Project not found', status: 404 } }), 300),
  )
const mockOr404 = <T>(data: T | undefined) => (data === undefined ? notFound<T>() : mock(data))

/**
 * The project comes with its school's graduation sets (one per year of the
 * timeframe on School Profile), so Contribute needs no second call.
 */
const withGraduationSets = (p: ProjectDetail | undefined): ProjectDetail | undefined => {
  if (!p || typeof p.school === 'string' || !p.school.id) return p
  const sets = mocks.graduationSets(p.school.id, schoolMocks.graduationYearsOf(p.school.id))
  return { ...p, school: { ...p.school, graduationSets: sets } }
}

export const fetchProjectById = (projectId: string) =>
  isLive('public')
    ? request<ProjectDetail>('GET', `/public/projects/${encodeURIComponent(projectId)}`)
    : mockOr404(withGraduationSets(mocks.projectById(projectId)))

/** Shared links (/p/:slug) open the project by slug. */
export const fetchProjectBySlug = (slug: string) =>
  isLive('public')
    ? request<ProjectDetail>('GET', `/public/projects/slug/${encodeURIComponent(slug)}`)
    : mockOr404(withGraduationSets(mocks.projectBySlug(slug)))

export const fetchProjectBudgetItems = (projectId: string) =>
  isLive('public')
    ? request<BudgetItem[]>('GET', `/public/projects/${encodeURIComponent(projectId)}/budget-items`)
    : mockOr404(mocks.budgetItems(projectId))

export const fetchProjectUpdates = (projectId: string) =>
  isLive('public')
    ? request<ProjectUpdate[]>('GET', `/public/projects/${encodeURIComponent(projectId)}/updates`)
    : mockOr404(mocks.projectUpdates(projectId))

export const fetchProjectSupporters = (projectId: string) =>
  isLive('public')
    ? request<Supporter[]>('GET', `/public/projects/${encodeURIComponent(projectId)}/supporters`)
    : mockOr404(mocks.supporters(projectId))

// Contribute, 4 steps (public). No money moves through Alumni Fund: a
// contribution is a pledge, and its receipt goes to the school and the giver.

export const fetchContributionSummary = (projectId: string) =>
  isLive('contributions')
    ? request<ContributionSummary>(
        'GET',
        `/public/projects/${encodeURIComponent(projectId)}/contribution-summary`,
      )
    : mockOr404(mocks.contributionSummary(projectId))


/** Saves the pledge and emails the receipt to the school and the giver. */
export const createContribution = (details: NewContribution) =>
  isLive('contributions')
    ? request<CreatedContribution>('POST', '/contributions', details)
    : mock(mocks.createContribution(details))

export const fetchContributionReceipt = (reference: string) =>
  isLive('contributions')
    ? request<ContributionReceipt>('GET', `/contributions/${encodeURIComponent(reference)}/receipt`)
    : mockOr404(mocks.contributionReceipt(reference))

/** "Receipt_T123….pdf": the PDF as a Blob, for the browser to save. */
export async function downloadContributionReceiptPdf(reference: string): Promise<ApiResult<Blob>> {
  if (!isLive('contributions')) {
    const receipt = mocks.contributionReceipt(reference)
    return receipt ? mock(mocks.receiptPdf(receipt)) : notFound<Blob>()
  }
  // Not JSON, so this skips request(). The route is public: no token needed.
  const base = import.meta.env.VITE_API_BASE_URL ?? ''
  try {
    const res = await fetch(`${base}/contributions/${encodeURIComponent(reference)}/receipt.pdf`)
    if (!res.ok) return { data: null, error: { message: res.statusText || 'Download failed', status: res.status } }
    return { data: await res.blob(), error: null }
  } catch (cause) {
    return { data: null, error: { message: 'Network error', cause } }
  }
}

/** Optional in the reference: counts shares. Failures are ignored. */
export const trackProjectShare = (projectId: string, channel: ShareChannel) =>
  isLive('contributions')
    ? request<{ ok: boolean }>('POST', `/public/projects/${encodeURIComponent(projectId)}/shares`, { channel })
    : mock({ ok: true })

// ---------------------------------------------------------------------------
// Sign-in and registration (school). Express answers with a Supabase session,
// which React stores with supabase.auth.setSession so every later request
// carries the school's token.

async function storeSession(session: AuthSession): Promise<ApiResult<null>> {
  if (!supabase) return { data: null, error: { message: 'Sign-in is not configured (Supabase keys missing)' } }
  const { error } = await supabase.auth.setSession(session)
  return error ? { data: null, error: { message: error.message, cause: error } } : { data: null, error: null }
}

/** Live check on the Register form while the school types a username. */
export const checkUsernameAvailable = (username: string) =>
  isLive('auth')
    ? request<{ available: boolean }>('GET', `/auth/schools/username-available${toQuery({ username })}`)
    : delayed(schoolMocks.usernameAvailable(username))

/** "Register as School": creates the login and a pending school, then signs it in. */
export async function registerSchool(details: NewSchoolRegistration): Promise<ApiResult<{ schoolId: string }>> {
  if (!isLive('auth')) return delayed(schoolMocks.register(details))
  const res = await request<RegisteredSchool>('POST', '/auth/schools/register', details)
  if (res.error) return res
  const stored = await storeSession(res.data.session)
  return stored.error ? stored : { data: { schoolId: res.data.schoolId }, error: null }
}

/** "Log In as school": school name, one of email / phone / username, and the password. */
export async function loginSchool(details: SchoolLogin): Promise<ApiResult<null>> {
  if (!isLive('auth')) {
    const res = schoolMocks.login(details)
    return delayed(res.error ? res : { data: null, error: null })
  }
  const res = await request<{ session: AuthSession }>('POST', '/auth/schools/login', details)
  return res.error ? res : storeSession(res.data.session)
}

/** Accreditation, proof of address, registration certificate (multipart, one docType per file). */
export function uploadSchoolDocuments(files: { file: File; docType: SchoolDocType }[]) {
  if (!isLive('schools')) return delayed(schoolMocks.uploadDocuments(files))
  const form = new FormData()
  for (const { file, docType } of files) {
    form.append('files', file)
    form.append('docType', docType)
  }
  return request<SchoolDocument[]>('POST', '/schools/me/documents', form, { isForm: true })
}

/** Confirmation screen: "Awaiting admin confirmation". */
export const fetchMyVerificationStatus = () =>
  isLive('schools')
    ? request<MyVerificationStatus>('GET', '/schools/me/verification-status')
    : delayed(schoolMocks.verificationStatus())

// School dashboard and projects (school). The school id comes from the token.

const projectPath = (projectId: string) => `/schools/me/projects/${encodeURIComponent(projectId)}`

export const fetchMySchoolDashboard = () =>
  isLive('schools') ? request<MySchoolDashboard>('GET', '/schools/me/dashboard') : delayed(schoolMocks.dashboard())

/** "Your projects", drafts included. */
export const fetchMyProjects = (status?: ProjectStatus) =>
  isLive('schools')
    ? request<MyProjectSummary[]>('GET', `/schools/me/projects${toQuery({ status })}`)
    : delayed(schoolMocks.projectsList(status))

/** "View project": works for drafts. */
export const fetchMyProjectById = (projectId: string) =>
  isLive('schools') ? request<MyProject>('GET', projectPath(projectId)) : delayed(schoolMocks.projectById(projectId))

/** "Create Project" → Save draft. */
export const createProjectDraft = (details: ProjectDraftDetails) =>
  isLive('schools')
    ? request<CreatedProjectDraft>('POST', '/schools/me/projects', details)
    : delayed(schoolMocks.createDraft(details))

/** "Edit Project" → Save draft. */
export const updateProject = (projectId: string, changes: Partial<ProjectDraftDetails>) =>
  isLive('schools')
    ? request<MyProject>('PATCH', projectPath(projectId), changes)
    : delayed(schoolMocks.updateProject(projectId, changes))

/** Replaces the budget lines the admin reviews. */
export const saveProjectBudgetItems = (projectId: string, items: BudgetItem[]) =>
  isLive('schools')
    ? request<SavedBudget>('PUT', `${projectPath(projectId)}/budget-items`, items)
    : delayed(schoolMocks.saveBudget(projectId, items))

function filesForm(files: File[]) {
  const form = new FormData()
  for (const file of files) form.append('files', file)
  return form
}

/** Drag-and-drop photos and videos. */
export const uploadProjectMedia = (projectId: string, files: File[]) =>
  isLive('schools')
    ? request<MyProjectMedia[]>('POST', `${projectPath(projectId)}/media`, filesForm(files), { isForm: true })
    : delayed(schoolMocks.uploadMedia(projectId, files))

export const deleteProjectMedia = (projectId: string, mediaId: string) =>
  isLive('schools')
    ? request<{ ok: boolean }>('DELETE', `${projectPath(projectId)}/media/${encodeURIComponent(mediaId)}`)
    : delayed(schoolMocks.deleteMedia(projectId, mediaId))

/** "Submit for approval": status becomes pending_review. */
export const submitProjectForApproval = (projectId: string) =>
  isLive('schools')
    ? request<{ status: ProjectStatus }>('POST', `${projectPath(projectId)}/submit`)
    : delayed(schoolMocks.submitProject(projectId))

// Progress updates (school)

/** "Post Progress Update" → Publish update. Refused while the project is a draft. */
export const createProjectUpdate = (projectId: string, update: NewProjectUpdate) =>
  isLive('schools')
    ? request<CreatedProjectUpdate>('POST', `${projectPath(projectId)}/updates`, update)
    : delayed(schoolMocks.createUpdate(projectId, update))

/** "Add photos or videos" as proof. */
export const uploadProjectUpdateMedia = (projectId: string, files: File[]) =>
  isLive('schools')
    ? request<UploadedMedia[]>('POST', `${projectPath(projectId)}/updates/media`, filesForm(files), { isForm: true })
    : delayed(schoolMocks.uploadUpdateMedia(projectId, files))

/** "All updates" list. */
export const fetchMyProjectUpdates = (projectId: string) =>
  isLive('schools')
    ? request<MyProjectUpdate[]>('GET', `${projectPath(projectId)}/updates`)
    : delayed(schoolMocks.projectUpdates(projectId))

// Donations, donors and profile (school). Anonymous givers' name, email and
// phone never reach these screens: the server strips them.

export const fetchMyDonations = (page = 1) =>
  isLive('schools')
    ? request<MyDonationsPage>('GET', `/schools/me/donations${toQuery({ page })}`)
    : delayed(schoolMocks.donations(page))

const contributionPath = (contributionId: string) => `/schools/me/contributions/${encodeURIComponent(contributionId)}`

/** The money arrived in the school's account; the pledge now counts toward "total raised". */
export const markContributionAsReceived = (contributionId: string, details: { receivedAt: string; note: string }) =>
  isLive('schools')
    ? request<{ status: 'received'; receivedAt: string }>('POST', `${contributionPath(contributionId)}/mark-received`, details)
    : delayed(schoolMocks.markReceived(contributionId, details.receivedAt, details.note))

/** The giver did not follow through or withdrew. */
export const markContributionAsCancelled = (contributionId: string, reason: string) =>
  isLive('schools')
    ? request<{ status: 'cancelled' }>('POST', `${contributionPath(contributionId)}/cancel`, { reason })
    : delayed(schoolMocks.markCancelled(contributionId))

/** Donors tab; anonymous gifts are left out. */
export const fetchMyDonors = (search = '') =>
  isLive('schools')
    ? request<MyDonor[]>('GET', `/schools/me/donors${toQuery({ search })}`)
    : delayed(schoolMocks.donors(search))

/** "Alumni Donors" for one project. */
export const fetchProjectDonors = (projectId: string) =>
  isLive('schools')
    ? request<ProjectDonor[]>('GET', `${projectPath(projectId)}/donors`)
    : delayed(schoolMocks.projectDonors(projectId))

export const fetchMySchoolProfile = () =>
  isLive('schools') ? request<MySchoolProfile>('GET', '/schools/me') : delayed(schoolMocks.profile())

/**
 * "Send for approval" on School Profile: name, address and contact details
 * change only once the admin approves. A new request replaces a waiting one.
 */
export const requestSchoolDetailsChange = (input: SchoolDetailsChangeInput) =>
  isLive('schools')
    ? request<SchoolChangeRequest>('POST', '/schools/me/change-requests', input)
    : delayed(schoolMocks.requestDetailsChange(input))

/**
 * "Graduation sets" on School Profile: the years givers pick their set from.
 * Saved straight away. Not in the reference.
 */
export const saveMyGraduationYears = (years: GraduationYearsInput) =>
  isLive('schools')
    ? // The response isn't used: the card reloads the profile afterwards.
      request<unknown>('PATCH', '/schools/me', years)
    : delayed(schoolMocks.saveGraduationYears(years))

/** "Withdraw request": drops a change request that is still waiting. */
export const withdrawSchoolChangeRequest = (requestId: string) =>
  isLive('schools')
    ? request<null>('DELETE', `/schools/me/change-requests/${encodeURIComponent(requestId)}`)
    : delayed(schoolMocks.withdrawChangeRequest(requestId))

export function uploadMySchoolLogo(file: File) {
  if (!isLive('schools')) return delayed(schoolMocks.uploadLogo(file))
  const form = new FormData()
  form.append('file', file)
  return request<{ logoUrl: string }>('POST', '/schools/me/logo', form, { isForm: true })
}

// Pledge inbox (school). Alumni Fund emails the giver from a no-reply
// address; the school never sees an anonymous giver's address.

const inboxPath = (contributionId: string) => `/schools/me/inbox/${encodeURIComponent(contributionId)}`

/** Inbox list, newest first. `filter` maps to ?status= and ?toEmail=true. */
export const fetchMyPledgeInbox = (filter: InboxFilter = 'all', page = 1) =>
  isLive('schools')
    ? request<InboxPage>(
        'GET',
        `/schools/me/inbox${toQuery({
          status: filter === 'all' || filter === 'to_email' ? undefined : filter,
          toEmail: filter === 'to_email' ? 'true' : undefined,
          page,
        })}`,
      )
    : delayed(schoolMocks.inbox(filter, page))

/** Badge on the Inbox tab: pledges the school has not emailed yet. */
export const fetchMyToEmailCount = () =>
  isLive('schools')
    ? request<{ toEmail: number }>('GET', '/schools/me/inbox/to-email-count')
    : delayed(schoolMocks.toEmailCount())

export const fetchPledgeDetail = (contributionId: string) =>
  isLive('schools') ? request<PledgeDetail>('GET', inboxPath(contributionId)) : delayed(schoolMocks.pledgeDetail(contributionId))

/** "Send email": account details, a thank-you or a question. */
export const sendEmailToDonor = (contributionId: string, email: NewDonorEmail) =>
  isLive('schools')
    ? request<{ id: string; sentAt: string; deliveryStatus: DeliveryStatus }>('POST', `${inboxPath(contributionId)}/emails`, email)
    : delayed(schoolMocks.sendEmail(contributionId, email))

/** The school's copy of the receipt, for its records. Needs the school's token. */
export async function downloadMyPledgeReceiptPdf(contributionId: string): Promise<ApiResult<Blob>> {
  if (!isLive('schools')) {
    const found = schoolMocks.pledgeReceipt(contributionId)
    if (found.error) return delayed<Blob>({ data: null, error: found.error })
    const { c, projectTitle } = found.data
    const profile = schoolMocks.profile()
    return mock(
      mocks.receiptPdf({
        reference: c.reference,
        amount: c.amount,
        visibleAs: c.anonymous ? 'Anonymous Supporter' : c.fullName ?? '',
        projectTitle,
        schoolName: profile.data?.name ?? '',
        status: c.status,
        createdAt: c.createdAt,
      }),
    )
  }
  const base = import.meta.env.VITE_API_BASE_URL ?? ''
  const headers: Record<string, string> = {}
  if (supabase) {
    const { data } = await supabase.auth.getSession()
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`
  }
  try {
    const res = await fetch(`${base}${inboxPath(contributionId)}/receipt.pdf`, { headers })
    if (!res.ok) return { data: null, error: { message: res.statusText || 'Download failed', status: res.status } }
    return { data: await res.blob(), error: null }
  } catch (cause) {
    return { data: null, error: { message: 'Network error', cause } }
  }
}
