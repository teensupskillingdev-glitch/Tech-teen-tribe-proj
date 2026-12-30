// admin/: loginAdmin, fetchCurrentUser, logout and the admin functions from
// the Alumni Fund API reference. Screens import only from here and never read
// Supabase tables. Each function returns mock data until its feature is listed
// in VITE_LIVE_FEATURES (or VITE_USE_MOCKS is not "true").
import { supabase } from '../lib/supabase'
import { request, toQuery, type ApiResult } from './client'
import * as mocks from './mocks'
import type {
  AdminAttentionItems,
  AdminCategory,
  AdminNote,
  AdminOverviewStats,
  ContributionStatus,
  CurrentUser,
  MfaEnrollment,
  MfaStep,
  ModerationListItem,
  NewAdminNote,
  NoteFilter,
  NoteSubject,
  ProjectForReview,
  ProjectStatus,
  ReviewChecks,
  SchoolChangeRequest,
  SitePage,
  SitePageSection,
  SitePageSlug,
  SchoolDocument,
  SchoolForVerification,
  SchoolListItem,
  SchoolStatus,
  TransactionDetail,
  TransactionPage,
} from './types'

export type * from './types'
export type { ApiError, ApiResult } from './client'
export { PAGE_SIZE, MOCK_MFA_CODE } from './mocks'

type Feature = 'auth' | 'admin'

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
const live = (import.meta.env.VITE_LIVE_FEATURES ?? '').split(',').map((f: string) => f.trim())
const isLive = (feature: Feature) => !useMocks || live.includes(feature)
/** Sign-in runs on mocks: the two-step screen shows the test code. */
export const isMockAuth = !isLive('auth')
const mock = <T>(fn: () => ApiResult<T>) => mocks.delayed(fn())
const admin = <T>(liveCall: () => Promise<ApiResult<T>>, mockCall: () => ApiResult<T>) =>
  isLive('admin') ? liveCall() : mock(mockCall)

// Sign-in

/** Who is signed in and their role. */
export const fetchCurrentUser = (): Promise<ApiResult<CurrentUser>> =>
  isLive('auth') ? request<CurrentUser>('GET', '/me') : mock(mocks.auth.currentUser)

/** "Sign out" on Admin Settings: ends the Supabase session in this browser. */
export async function logout(): Promise<ApiResult<null>> {
  sessionOnly.clear()
  if (!isLive('auth')) {
    mocks.auth.logout()
    return { data: null, error: null }
  }
  if (!supabase) return { data: null, error: null }
  const { error } = await supabase.auth.signOut()
  return error ? { data: null, error: { message: error.message, cause: error } } : { data: null, error: null }
}

/**
 * "Admin sign in": supabase-js signInWithPassword, then fetchCurrentUser()
 * must report role "admin"; any other account is signed straight back out.
 * Without "Keep me signed in" the session ends when the browser closes
 * (see endSessionIfBrowserRestarted).
 */
export async function loginAdmin(
  email: string,
  password: string,
  keepSignedIn = false,
): Promise<ApiResult<{ user: CurrentUser }>> {
  if (!isLive('auth')) {
    const res = await mock(() => mocks.auth.login(email, password))
    if (!res.error) markSession(keepSignedIn)
    return res
  }
  if (!supabase) {
    return { data: null, error: { message: 'Sign-in is not set up yet: add the Supabase keys to .env.local' } }
  }
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
  if (signInError) return { data: null, error: { message: 'Wrong login details', status: 401 } }

  const { data: user, error } = await fetchCurrentUser()
  if (error) {
    await logout()
    return { data: null, error }
  }
  if (user.role !== 'admin') {
    await logout()
    return { data: null, error: { message: 'Wrong login details', status: 403 } }
  }

  markSession(keepSignedIn)
  return { data: { user }, error: null }
}

// Two-step sign-in (Supabase MFA, authenticator app)
//
// Every admin needs a second step after the password: an authenticator app
// code, which lifts the session from aal1 to aal2. The screens only guide the
// admin through it; the real lock is the Express server refusing /admin
// requests whose token isn't aal2. GET /me must still accept an aal1 token,
// because sign-in calls it to check the role before the code is asked for.

const notConfigured = { message: 'Sign-in is not set up yet: add the Supabase keys to .env.local' }
const wrongCode = { message: "That code didn't work. Check the app and try again.", status: 401 }

/** Which second step this session still needs, if any. */
export async function fetchMfaStep(): Promise<ApiResult<MfaStep>> {
  if (!isLive('auth')) return mock(mocks.mfa.step)
  if (!supabase) return { data: null, error: notConfigured }

  const level = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (level.error) return { data: null, error: { message: level.error.message, cause: level.error } }
  if (level.data.currentLevel === 'aal2') return { data: { kind: 'done' }, error: null }

  const factors = await supabase.auth.mfa.listFactors()
  if (factors.error) return { data: null, error: { message: factors.error.message, cause: factors.error } }
  const app = factors.data.totp[0]
  return { data: app ? { kind: 'verify', factorId: app.id } : { kind: 'enroll' }, error: null }
}

/** "Set up your authenticator app": a new QR code to scan. */
export async function startMfaEnrollment(): Promise<ApiResult<MfaEnrollment>> {
  if (!isLive('auth')) return mock(mocks.mfa.enroll)
  if (!supabase) return { data: null, error: notConfigured }

  // A setup started earlier and never finished blocks a new one: remove it.
  const factors = await supabase.auth.mfa.listFactors()
  if (factors.error) return { data: null, error: { message: factors.error.message, cause: factors.error } }
  for (const f of factors.data.all) {
    if (f.factor_type === 'totp' && f.status === 'unverified') {
      await supabase.auth.mfa.unenroll({ factorId: f.id })
    }
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    friendlyName: 'Authenticator app',
    issuer: 'Alumnifund Admin',
  })
  if (error) return { data: null, error: { message: error.message, cause: error } }
  return { data: { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret }, error: null }
}

/** Checks a 6-digit code; on success the session becomes aal2. */
export async function verifyMfaCode(factorId: string, code: string): Promise<ApiResult<null>> {
  if (!isLive('auth')) return mock(() => mocks.mfa.verify(factorId, code))
  if (!supabase) return { data: null, error: notConfigured }

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
  if (error) return { data: null, error: { ...wrongCode, cause: error } }
  return { data: null, error: null }
}

/** For the route guard and sign-in: who is signed in, and their second step. */
export async function fetchAdminAccess(): Promise<ApiResult<{ user: CurrentUser; mfa: MfaStep }>> {
  const me = await fetchCurrentUser()
  if (me.error) return me
  if (me.data.role !== 'admin') return { data: { user: me.data, mfa: { kind: 'done' } }, error: null }
  const mfa = await fetchMfaStep()
  if (mfa.error) return mfa
  return { data: { user: me.data, mfa: mfa.data }, error: null }
}

function markSession(keepSignedIn: boolean) {
  if (keepSignedIn) sessionOnly.clear()
  else sessionOnly.mark()
}

// "Keep me signed in" unticked: supabase-js always keeps the session in
// localStorage, so remember the choice there plus a marker in sessionStorage,
// which the browser clears when it closes. A missing marker on the next start
// means the browser was restarted, so the session is ended.
const SESSION_ONLY_KEY = 'af-admin-session-only'

const sessionOnly = {
  mark() {
    localStorage.setItem(SESSION_ONLY_KEY, '1')
    sessionStorage.setItem(SESSION_ONLY_KEY, '1')
  },
  clear() {
    localStorage.removeItem(SESSION_ONLY_KEY)
    sessionStorage.removeItem(SESSION_ONLY_KEY)
  },
  browserRestarted() {
    return localStorage.getItem(SESSION_ONLY_KEY) === '1' && sessionStorage.getItem(SESSION_ONLY_KEY) !== '1'
  },
}

/** Call once at startup, before any screen checks the session. */
export async function endSessionIfBrowserRestarted() {
  if (sessionOnly.browserRestarted()) await logout()
}

// Admin overview

export const fetchAdminOverviewStats = () =>
  admin(() => request<AdminOverviewStats>('GET', '/admin/stats'), mocks.overviewStats)

export const fetchAdminAttentionItems = () =>
  admin(() => request<AdminAttentionItems>('GET', '/admin/attention'), mocks.attentionItems)

// School verification

/** `status` empty = every school ("All"). */
export const fetchSchoolsForVerification = (status: SchoolStatus | '') =>
  admin(
    () => request<SchoolListItem[]>('GET', `/admin/schools${toQuery({ status })}`),
    () => mocks.schools.list(status),
  )

export const fetchSchoolForVerification = (schoolId: string) =>
  admin(
    () => request<SchoolForVerification>('GET', `/admin/schools/${encodeURIComponent(schoolId)}`),
    () => mocks.schools.get(schoolId),
  )

/** "Open": a signed URL that expires in a few minutes. */
export const fetchSchoolDocumentUrl = (documentId: string) =>
  admin(
    () => request<{ url: string; expiresAt: string }>('GET', `/admin/school-documents/${encodeURIComponent(documentId)}/url`),
    () => mocks.schools.documentUrl(documentId),
  )

/** "Document is valid" tick. */
export const markSchoolDocumentValid = (documentId: string, isValid: boolean) =>
  admin(
    () => request<SchoolDocument>('PATCH', `/admin/school-documents/${encodeURIComponent(documentId)}`, { isValid }),
    () => mocks.schools.markDocumentValid(documentId, isValid),
  )

/** "Approve school"; emails the contact person. */
export const approveSchool = (schoolId: string, note: string) =>
  admin(
    () => request<{ status: SchoolStatus }>('POST', `/admin/schools/${encodeURIComponent(schoolId)}/approve`, { note }),
    () => mocks.schools.decide(schoolId, 'approved', note),
  )

export const requestSchoolChanges = (schoolId: string, note: string) =>
  admin(
    () => request<{ status: SchoolStatus }>('POST', `/admin/schools/${encodeURIComponent(schoolId)}/request-changes`, { note }),
    () => mocks.schools.decide(schoolId, 'changes_requested', note),
  )

/** "Decline" with the reviewer note; emails the reason. */
export const declineSchool = (schoolId: string, reason: string) =>
  admin(
    () => request<{ status: SchoolStatus }>('POST', `/admin/schools/${encodeURIComponent(schoolId)}/decline`, { reason }),
    () => mocks.schools.decide(schoolId, 'declined', reason),
  )

/** School detail changes (name, address, contact) waiting for approval. */
export const fetchSchoolChangeRequests = () =>
  admin(() => request<SchoolChangeRequest[]>('GET', '/admin/school-change-requests'), mocks.schools.changeRequests)

export const resolveSchoolChangeRequest = (requestId: string, decision: 'approve' | 'reject', note = '') =>
  admin(
    () =>
      request<SchoolChangeRequest>('POST', `/admin/school-change-requests/${encodeURIComponent(requestId)}`, {
        decision,
        note,
      }),
    () => mocks.schools.resolveChangeRequest(requestId, decision, note),
  )

// Project moderation

export const fetchProjectsForModeration = (status: ProjectStatus = 'pending_review') =>
  admin(
    () => request<ModerationListItem[]>('GET', `/admin/projects${toQuery({ status })}`),
    () => mocks.projects.list(status),
  )

export const fetchProjectForReview = (projectId: string) =>
  admin(
    () => request<ProjectForReview>('GET', `/admin/projects/${encodeURIComponent(projectId)}`),
    () => mocks.projects.get(projectId),
  )

/** Saves the ticks and the reviewer note. */
export const saveProjectReviewChecklist = (projectId: string, checks: ReviewChecks, note: string) =>
  admin(
    () =>
      request<ProjectForReview['checklist']>('PUT', `/admin/projects/${encodeURIComponent(projectId)}/review`, {
        checks,
        note,
      }),
    () => mocks.projects.saveChecklist(projectId, checks, note),
  )

/** "Approve & Publish": the project goes live. */
export const approveAndPublishProject = (projectId: string, note: string) =>
  admin(
    () =>
      request<{ status: ProjectStatus; publishedAt?: string }>('POST', `/admin/projects/${encodeURIComponent(projectId)}/approve`, {
        note,
      }),
    () => mocks.projects.decide(projectId, 'active'),
  )

/** "Request Edits": back to the school with the note. */
export const requestProjectEdits = (projectId: string, note: string) =>
  admin(
    () => request<{ status: ProjectStatus }>('POST', `/admin/projects/${encodeURIComponent(projectId)}/request-edits`, { note }),
    () => mocks.projects.decide(projectId, 'changes_requested'),
  )

export const declineProject = (projectId: string, reason: string) =>
  admin(
    () => request<{ status: ProjectStatus }>('POST', `/admin/projects/${encodeURIComponent(projectId)}/decline`, { reason }),
    () => mocks.projects.decide(projectId, 'declined'),
  )

// Transactions: pledges and receipts

export const fetchTransactions = (filters: { status?: ContributionStatus | ''; page?: number }) =>
  admin(
    () => request<TransactionPage>('GET', `/admin/transactions${toQuery({ status: filters.status, page: filters.page })}`),
    () => mocks.transactions.list(filters.status ?? '', filters.page ?? 1),
  )

export const fetchTransactionById = (contributionId: string) =>
  admin(
    () => request<TransactionDetail>('GET', `/admin/transactions/${encodeURIComponent(contributionId)}`),
    () => mocks.transactions.get(contributionId),
  )

/** Sends the receipt to the school again if it was missed. */
export const resendReceiptToSchool = (contributionId: string) =>
  admin(
    () => request<{ sentAt: string }>('POST', `/admin/transactions/${encodeURIComponent(contributionId)}/resend-receipt`),
    () => mocks.transactions.resendReceipt(contributionId),
  )

/** Marks a pledge received on the school's behalf (logged in audit_log). */
export const adminMarkContributionAsReceived = (contributionId: string, details: { receivedAt: string; note: string }) =>
  admin(
    () =>
      request<{ status: 'received'; receivedAt: string; markedBy: string }>(
        'POST',
        `/admin/transactions/${encodeURIComponent(contributionId)}/mark-received`,
        details,
      ),
    () => mocks.transactions.markReceived(contributionId, details.receivedAt, details.note),
  )

/** Closes a pledge that will not be paid. */
export const adminMarkContributionAsCancelled = (contributionId: string, reason: string) =>
  admin(
    () => request<{ status: 'cancelled' }>('POST', `/admin/transactions/${encodeURIComponent(contributionId)}/cancel`, { reason }),
    () => mocks.transactions.cancel(contributionId, reason),
  )

// Project categories

export const fetchAdminCategories = () =>
  admin(() => request<AdminCategory[]>('GET', '/admin/categories'), mocks.categories.list)

export const createCategory = (name: string) =>
  admin(
    () => request<AdminCategory>('POST', '/admin/categories', { name }),
    () => mocks.categories.create(name),
  )

/** The new name shows on every project already in the category. */
export const renameCategory = (categoryId: string, name: string) =>
  admin(
    () => request<AdminCategory>('PATCH', `/admin/categories/${encodeURIComponent(categoryId)}`, { name }),
    () => mocks.categories.rename(categoryId, name),
  )

// Help and Terms pages

/** The same public route the site reads. */
export const fetchSitePage = (slug: SitePageSlug) =>
  admin(() => request<SitePage>('GET', `/public/pages/${slug}`), () => mocks.sitePages.get(slug))

/** Replaces the whole page; visitors see it at once. */
export const saveSitePage = (slug: SitePageSlug, sections: SitePageSection[]) =>
  admin(
    () => request<SitePage>('PUT', `/admin/pages/${slug}`, { sections }),
    () => mocks.sitePages.save(slug, sections),
  )

// Notes and follow-ups

export const fetchAdminNotes = (filter: NoteFilter) =>
  admin(
    () => request<AdminNote[]>('GET', `/admin/notes${toQuery({ filter })}`),
    () => mocks.notes.list(filter),
  )

/** "Related to: select school or alumnus". */
export const searchNoteSubjects = (query: string) =>
  admin(
    () => request<NoteSubject[]>('GET', `/admin/note-subjects${toQuery({ search: query })}`),
    () => mocks.notes.subjects(query),
  )

export const createAdminNote = (note: NewAdminNote) =>
  admin(
    () => request<AdminNote>('POST', '/admin/notes', note),
    () => mocks.notes.create(note),
  )

/** Moves a follow-up to Done. */
export const markAdminNoteDone = (noteId: string) =>
  admin(
    () => request<AdminNote>('PATCH', `/admin/notes/${encodeURIComponent(noteId)}`, { isDone: true }),
    () => mocks.notes.markDone(noteId),
  )
