// Mock data for the school screens (sign-in, registration and /schools/me),
// shaped like the reference's responses. Kept in localStorage so a school
// can sign in, create projects and email givers across reloads.
// Delete this file once VITE_USE_MOCKS=false.
import classroomReading from '../assets/figma/classroom-reading.jpg'
import classroomRepairs from '../assets/figma/classroom-repairs.jpg'
import roofSurvey from '../assets/figma/roof-survey.jpg'
import { categories } from './mocks'
import type { ApiResult } from './client'
import type {
  BudgetItem,
  ContributionStatus,
  CreatedProjectDraft,
  CreatedProjectUpdate,
  CurrentUser,
  InboxFilter,
  InboxItem,
  InboxPage,
  MyDonation,
  MyDonationsPage,
  MyDonor,
  MyProject,
  MyProjectSummary,
  MySchoolDashboard,
  MySchoolProfile,
  MyVerificationStatus,
  NewDonorEmail,
  NewProjectUpdate,
  NewSchoolRegistration,
  PledgeDetail,
  PledgeEmail,
  ProjectDonor,
  ProjectDraftDetails,
  SavedBudget,
  SchoolDocType,
  SchoolDocument,
  SchoolLogin,
  GraduationYearsInput,
  SchoolChangeRequest,
  SchoolDetailField,
  SchoolDetailsChangeInput,
  UploadedMedia,
  VerificationStatus,
} from './types'

/** Every mock school account signs in with this password. */
export const MOCK_PASSWORD = 'password123'
/** A newly registered school is approved this long after registering. */
const MOCK_REVIEW_MS = 20_000
const PAGE_SIZE = 10
const DAY = 86_400_000

type Account = {
  schoolId: string
  userId: string
  name: string
  username: string
  email: string
  phone: string
  password: string
  registeredAt: number
  /** Stays as set for the seed school; new schools are approved after MOCK_REVIEW_MS. */
  status: VerificationStatus | 'auto'
  reviewerNote: string | null
  address: string
  logoUrl: string | null
  contactPerson: { fullName: string; role: string; email: string; phone: string }
  /** The timeframe its graduation sets come from; unset on new schools. */
  graduationYears?: { from: number; to: number } | null
}

type Contribution = {
  id: string
  reference: string
  projectId: string
  amount: number
  anonymous: boolean
  fullName: string | null
  classSet: string | null
  email: string
  dedication: string | null
  status: ContributionStatus
  createdAt: string
  receivedAt: string | null
  emails: PledgeEmail[]
}

type Project = Omit<MyProject, 'totalReceived' | 'totalPledged' | 'donorCount' | 'daysLeft'> & { schoolId: string }

type Store = {
  accounts: Account[]
  projects: Project[]
  contributions: Contribution[]
  /** Detail changes waiting for (or decided by) the admin. */
  changeRequests: (SchoolChangeRequest & { schoolId: string })[]
  /** Uploaded files are kept as object URLs for this tab only. */
  uploads: Record<string, UploadedMedia & { type: 'image' | 'video' }>
}

const STORE_KEY = 'af-mock-school-store-v1'
const SESSION_KEY = 'af-mock-school-session'

const iso = (msFromNow: number) => new Date(Date.now() + msFromNow).toISOString()
const isoDate = (msFromNow: number) => iso(msFromNow).slice(0, 10)
const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`
const clean = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()

function seed(): Store {
  const schoolId = 's-makoko-secondary'
  const project = (p: Partial<Project> & Pick<Project, 'id' | 'title' | 'status'>): Project => ({
    schoolId,
    slug: p.id.replace(/^p-/, ''),
    categoryId: 'infrastructure',
    pitch: '',
    targetAmount: 0,
    targetCompletionDate: null,
    media: [],
    budgetItems: [],
    updates: [],
    reviewerNote: null,
    ...p,
  })
  const pledge = (
    id: string,
    projectId: string,
    amount: number,
    who: { name?: string; classSet?: string; email: string },
    status: ContributionStatus,
    daysAgo: number,
    emails: PledgeEmail[] = [],
    dedication: string | null = null,
  ): Contribution => ({
    id,
    reference: `T${id.toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(12, '7').slice(0, 12)}`,
    projectId,
    amount,
    anonymous: !who.name,
    fullName: who.name ?? null,
    classSet: who.classSet ?? null,
    email: who.email,
    dedication,
    status,
    createdAt: iso(-daysAgo * DAY),
    receivedAt: status === 'received' ? iso(-(daysAgo - 2) * DAY) : null,
    emails,
  })
  const email = (subject: string, body: string, daysAgo: number): PledgeEmail => ({
    id: newId('e'),
    subject,
    body,
    sentAt: iso(-daysAgo * DAY),
    deliveryStatus: 'delivered',
  })

  return {
    accounts: [
      {
        schoolId,
        userId: 'u-makoko',
        name: 'Makoko Secondary School',
        username: 'makoko',
        email: 'principal@makoko.example',
        phone: '+2348000000000',
        password: MOCK_PASSWORD,
        registeredAt: Date.now() - 90 * DAY,
        status: 'approved',
        reviewerNote: null,
        address: '12 School Road, Ikeja, Lagos',
        logoUrl: null,
        contactPerson: {
          fullName: 'Mrs. Adaeze Okafor',
          role: 'Principal',
          email: 'principal@makoko.example',
          phone: '+234 800 000 0000',
        },
        graduationYears: { from: 1990, to: 2024 },
      },
    ],
    projects: [
      project({
        id: 'p-library-renovation',
        title: 'Library Renovation',
        status: 'draft',
        categoryId: 'library-labs',
        targetAmount: 8_500_000,
        targetCompletionDate: isoDate(120 * DAY),
        pitch: 'Help our students develop a better study space, we need to build a better environment to promote ease of study.',
        budgetItems: [
          { item: 'Shelving', quantity: 12, cost: 250_000 },
          { item: 'Reading tables and chairs', quantity: 20, cost: 175_000 },
          { item: 'Books', quantity: 400, cost: 5_000 },
        ],
      }),
      project({
        id: 'p-science-lab',
        title: 'Science Lab Equipment',
        status: 'pending_review',
        categoryId: 'library-labs',
        targetAmount: 4_200_000,
        targetCompletionDate: isoDate(90 * DAY),
        pitch: 'Microscopes, burners and safety kit for the senior science classes.',
        budgetItems: [{ item: 'Lab equipment', quantity: 1, cost: 4_200_000 }],
      }),
      project({
        id: 'p-roof-repair',
        title: 'Classroom Roof Repair',
        status: 'active',
        categoryId: 'infrastructure',
        targetAmount: 8_500_000,
        targetCompletionDate: isoDate(23 * DAY),
        pitch: 'Four classrooms flood every rainy season. A new roof keeps 240 pupils dry.',
        media: [{ id: 'm-roof-1', url: classroomReading, type: 'image' }],
        budgetItems: [
          { item: 'Roofing sheets', quantity: 110, cost: 50_000 },
          { item: 'Labour', quantity: 1, cost: 3_000_000 },
        ],
        updates: [
          { id: 'u-roof-2', title: 'Classroom Roof Repair', note: 'New roof is in place. Shelving delivery is next.', publishedAt: iso(-6 * DAY) },
          { id: 'u-roof-1', title: 'Classroom Roof Repair', note: 'Site cleared and contractor mobilised.', publishedAt: iso(-21 * DAY) },
        ],
      }),
      project({
        id: 'p-sports-field',
        title: 'Sports Field Upgrade',
        status: 'active',
        categoryId: 'sports',
        targetAmount: 3_000_000,
        targetCompletionDate: isoDate(40 * DAY),
        pitch: 'Level and re-turf the field so every pupil can play safely.',
        media: [{ id: 'm-field-1', url: roofSurvey, type: 'image' }],
        budgetItems: [{ item: 'Turf and levelling', quantity: 1, cost: 3_000_000 }],
      }),
      project({
        id: 'p-computer-lab',
        title: 'Computer Lab',
        status: 'changes_requested',
        categoryId: 'technology',
        targetAmount: 6_000_000,
        targetCompletionDate: isoDate(150 * DAY),
        pitch: 'Twenty computers for 600 pupils who share eight old machines.',
        budgetItems: [{ item: 'Computers', quantity: 20, cost: 250_000 }],
        reviewerNote: 'The budget lines add up to ₦5,000,000 but the target is ₦6,000,000. Please make them match.',
      }),
      project({
        id: 'p-perimeter-fence',
        title: 'Perimeter Fence',
        status: 'completed',
        categoryId: 'infrastructure',
        targetAmount: 2_500_000,
        targetCompletionDate: isoDate(-30 * DAY),
        pitch: 'A fence to keep the school grounds safe.',
        media: [{ id: 'm-fence-1', url: classroomRepairs, type: 'image' }],
        budgetItems: [{ item: 'Fencing', quantity: 1, cost: 2_500_000 }],
      }),
    ],
    contributions: [
      pledge('c1', 'p-roof-repair', 25_000, { email: 'giver1@example.com' }, 'pledged', 0, [
        email('Payment details for your pledge', 'Thank you! Please pay to Access Bank 0123456789 with your reference.', 0),
      ]),
      pledge('c2', 'p-roof-repair', 3_000_000, { name: 'Tech Tribe Teens', classSet: 'Class of ’06', email: 'hello@techtribe.example' }, 'received', 17, [
        email('Our account details', 'Our account details are below. Thank you for your support.', 16),
      ], 'For the class of 2006'),
      pledge('c3', 'p-roof-repair', 50_000, { name: 'Funmi Adeyemi', classSet: 'Class of ’15', email: 'funmi@example.com' }, 'pledged', 19),
      pledge('c4', 'p-perimeter-fence', 1_000_000, { email: 'giver4@example.com' }, 'received', 36, [
        email('Thank you', 'Thank you, we have received it.', 35),
      ]),
      pledge('c5', 'p-sports-field', 250_000, { name: 'Chinedu Eze', classSet: 'Class of ’08', email: 'chinedu@example.com' }, 'pledged', 1),
      pledge('c6', 'p-sports-field', 120_000, { name: 'Ifeanyi Obi', classSet: 'Class of ’05', email: 'ifeanyi@example.com' }, 'cancelled', 60),
    ],
    changeRequests: [],
    uploads: {},
  }
}

let cache: Store | null = null

function store(): Store {
  if (cache) return cache
  try {
    const saved = localStorage.getItem(STORE_KEY)
    cache = saved ? (JSON.parse(saved) as Store) : seed()
    // Stores saved before change requests existed.
    cache.changeRequests ??= []
  } catch {
    cache = seed()
  }
  return cache
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store()))
  } catch {
    // Storage full or blocked: the data still lives for this page.
  }
}

const ok = <T>(data: T): ApiResult<T> => ({ data, error: null })
const fail = <T>(message: string, status: number): ApiResult<T> => ({ data: null, error: { message, status } })

// Session

function signedInAccount(): Account | null {
  const id = localStorage.getItem(SESSION_KEY)
  return store().accounts.find((a) => a.schoolId === id) ?? null
}

function statusOf(a: Account): VerificationStatus {
  if (a.status !== 'auto') return a.status
  return Date.now() - a.registeredAt >= MOCK_REVIEW_MS ? 'approved' : 'pending'
}

/** For calls that need a signed-in school, like requireUser + requireRole('school'). */
function withSchool<T>(run: (a: Account) => ApiResult<T>): ApiResult<T> {
  const a = signedInAccount()
  return a ? run(a) : fail('Sign in required', 401)
}

export const currentUser = (): ApiResult<CurrentUser> =>
  withSchool((a) => ok({ id: a.userId, email: a.email, username: a.username, role: 'school', schoolId: a.schoolId }))

export const signOut = () => localStorage.removeItem(SESSION_KEY)

// Sign-in and registration

export const usernameAvailable = (username: string) =>
  ok({ available: !store().accounts.some((a) => a.username === clean(username)) })

export function register(d: NewSchoolRegistration): ApiResult<{ schoolId: string }> {
  const s = store()
  const username = clean(d.username)
  if (s.accounts.some((a) => a.username === username)) return fail('That username is taken.', 409)
  if (s.accounts.some((a) => clean(a.email) === clean(d.email))) return fail('An account already uses that email.', 409)
  const schoolId = newId('s')
  s.accounts.push({
    schoolId,
    userId: newId('u'),
    name: d.name.trim(),
    username,
    email: d.email.trim(),
    phone: d.phone.trim(),
    password: d.password,
    registeredAt: Date.now(),
    status: 'auto',
    reviewerNote: null,
    address: d.address.trim(),
    logoUrl: null,
    contactPerson: { fullName: d.contactPersonName.trim(), role: d.contactPersonRole.trim(), email: d.email.trim(), phone: d.phone.trim() },
  })
  save()
  localStorage.setItem(SESSION_KEY, schoolId)
  return ok({ schoolId })
}

/** Same rules as POST /auth/schools/login: one error for every failure. */
export function login({ schoolName, identifier, password }: SchoolLogin): ApiResult<{ ok: true }> {
  const id = identifier.trim()
  const digits = id.replace(/[^\d]/g, '')
  const account = store().accounts.find((a) => {
    if (id.includes('@')) return clean(a.email) === clean(id)
    if (/^\+?[\d\s-]+$/.test(id)) return a.phone.replace(/[^\d]/g, '').endsWith(digits.replace(/^0/, ''))
    return a.username === clean(id)
  })
  if (!account || clean(account.name) !== clean(schoolName) || account.password !== password) {
    return fail('Wrong login details', 401)
  }
  localStorage.setItem(SESSION_KEY, account.schoolId)
  return ok({ ok: true })
}

/** New documents from a school sent back for changes put it back to pending. */
export const uploadDocuments = (files: { file: File; docType: SchoolDocType }[]): ApiResult<SchoolDocument[]> =>
  withSchool((a) => {
    if (statusOf(a) === 'changes_requested') {
      a.status = 'auto'
      a.registeredAt = Date.now()
      a.reviewerNote = null
      save()
    }
    return ok(files.map(({ file, docType }) => ({ id: newId('d'), docType, fileName: file.name, size: file.size })))
  })

export const verificationStatus = (): ApiResult<MyVerificationStatus> =>
  withSchool((a) => ok({ status: statusOf(a), reviewerNote: a.reviewerNote }))

// Projects

const contributionsOf = (projectId: string) => store().contributions.filter((c) => c.projectId === projectId)

function totals(p: Project) {
  const live = contributionsOf(p.id).filter((c) => c.status !== 'cancelled')
  const received = live.filter((c) => c.status === 'received')
  const donors = new Set(live.map((c) => (c.anonymous ? c.id : clean(c.email))))
  return {
    totalReceived: received.reduce((s, c) => s + c.amount, 0),
    totalPledged: live.reduce((s, c) => s + c.amount, 0),
    donorCount: donors.size,
    daysLeft:
      p.status === 'active' && p.targetCompletionDate
        ? Math.max(0, Math.ceil((new Date(p.targetCompletionDate).getTime() - Date.now()) / DAY))
        : null,
  }
}

const summary = (p: Project): MyProjectSummary => ({
  id: p.id,
  title: p.title,
  status: p.status,
  targetAmount: p.targetAmount,
  ...totals(p),
})

function full(p: Project): MyProject {
  const { schoolId: _schoolId, ...rest } = p
  void _schoolId
  return { ...rest, ...totals(p) }
}

const myProjects = (a: Account) => store().projects.filter((p) => p.schoolId === a.schoolId)

function withProject<T>(projectId: string, run: (p: Project, a: Account) => ApiResult<T>): ApiResult<T> {
  return withSchool((a) => {
    const p = myProjects(a).find((x) => x.id === projectId)
    return p ? run(p, a) : fail('Project not found', 404)
  })
}

export const dashboard = (): ApiResult<MySchoolDashboard> =>
  withSchool((a) => {
    const projects = myProjects(a)
    const all = projects.map(summary)
    const ids = new Set(projects.map((p) => p.id))
    const live = store().contributions.filter((c) => ids.has(c.projectId) && c.status !== 'cancelled')
    return ok({
      completedProjects: projects.filter((p) => p.status === 'completed').length,
      activeProjects: projects.filter((p) => p.status === 'active').length,
      totalReceived: all.reduce((s, p) => s + p.totalReceived, 0),
      totalPledged: all.reduce((s, p) => s + p.totalPledged, 0),
      donorCount: new Set(live.map((c) => (c.anonymous ? c.id : clean(c.email)))).size,
    })
  })

export const projectsList = (status?: string): ApiResult<MyProjectSummary[]> =>
  withSchool((a) => ok(myProjects(a).filter((p) => !status || p.status === status).map(summary)))

export const projectById = (projectId: string) => withProject(projectId, (p) => ok(full(p)))

const slugify = (title: string) =>
  `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project'}-${Math.random().toString(36).slice(2, 6)}`

export const createDraft = (d: ProjectDraftDetails): ApiResult<CreatedProjectDraft> =>
  withSchool((a) => {
    const id = newId('p')
    store().projects.unshift({
      id,
      schoolId: a.schoolId,
      slug: slugify(d.title),
      title: d.title.trim(),
      status: 'draft',
      categoryId: d.categoryId,
      targetAmount: d.targetAmount,
      targetCompletionDate: d.targetCompletionDate,
      pitch: d.pitch,
      media: [],
      budgetItems: [],
      updates: [],
      reviewerNote: null,
    })
    save()
    return ok({ projectId: id, status: 'draft' })
  })

const editable = (p: Project) => p.status === 'draft' || p.status === 'changes_requested'

export const updateProject = (projectId: string, changes: Partial<ProjectDraftDetails>) =>
  withProject(projectId, (p) => {
    if (!editable(p)) return fail('Only drafts and projects sent back for changes can be edited.', 409)
    Object.assign(p, changes)
    save()
    return ok(full(p))
  })

/** Decided: `cost` is the price of one item, so a line is quantity × cost. */
const budgetTotal = (items: BudgetItem[]) => items.reduce((s, i) => s + i.quantity * i.cost, 0)

export const saveBudget = (projectId: string, items: BudgetItem[]): ApiResult<SavedBudget> =>
  withProject(projectId, (p) => {
    if (!editable(p)) return fail('Only drafts and projects sent back for changes can be edited.', 409)
    p.budgetItems = items
    save()
    return ok({ items, total: budgetTotal(items) })
  })

function keepUpload(file: File): UploadedMedia & { type: 'image' | 'video' } {
  const media = { id: newId('m'), url: URL.createObjectURL(file), type: file.type.startsWith('video/') ? ('video' as const) : ('image' as const) }
  store().uploads[media.id] = media
  return media
}

export const uploadMedia = (projectId: string, files: File[]) =>
  withProject(projectId, (p) => {
    const added = files.map(keepUpload)
    p.media.push(...added)
    save()
    return ok(added)
  })

export const deleteMedia = (projectId: string, mediaId: string) =>
  withProject(projectId, (p) => {
    p.media = p.media.filter((m) => m.id !== mediaId)
    save()
    return ok({ ok: true })
  })

export const submitProject = (projectId: string) =>
  withProject(projectId, (p) => {
    if (!editable(p)) return fail('This project has already been submitted.', 409)
    const budget = budgetTotal(p.budgetItems)
    if (budget !== p.targetAmount) return fail('The budget lines must add up to the target amount.', 422)
    p.status = 'pending_review'
    p.reviewerNote = null
    save()
    return ok({ status: p.status })
  })

// Progress updates. Decided: an update's title is the project's name.

export const uploadUpdateMedia = (projectId: string, files: File[]) =>
  withProject(projectId, () => {
    const added = files.map(keepUpload)
    save()
    return ok(added.map(({ id, url }) => ({ id, url })))
  })

export const createUpdate = (projectId: string, u: NewProjectUpdate): ApiResult<CreatedProjectUpdate> =>
  withProject(projectId, (p) => {
    if (p.status !== 'active' && p.status !== 'completed') return fail('Progress updates can only be posted on live projects.', 409)
    const publishedAt = new Date().toISOString()
    const updateId = newId('u')
    p.updates.unshift({ id: updateId, title: p.title, note: u.note, publishedAt })
    save()
    return ok({ updateId, publishedAt })
  })

export const projectUpdates = (projectId: string) =>
  withProject(projectId, (p) => ok(p.updates))

// Donations, donors and profile

const mySchoolContributions = (a: Account) => {
  const titles = new Map(myProjects(a).map((p) => [p.id, p.title]))
  return store()
    .contributions.filter((c) => titles.has(c.projectId))
    .sort((x, y) => y.createdAt.localeCompare(x.createdAt))
    .map((c) => ({ c, projectTitle: titles.get(c.projectId)! }))
}

/** What a school may see: anonymous givers have no name or email. Givers never give a phone. */
const shownName = (c: Contribution) => (c.anonymous ? 'Anonymous Supporter' : c.fullName ?? '')

export const donations = (page = 1): ApiResult<MyDonationsPage> =>
  withSchool((a) => {
    const all: MyDonation[] = mySchoolContributions(a).map(({ c }) => ({
      contributionId: c.id,
      reference: c.reference,
      displayName: shownName(c),
      classSet: c.anonymous ? null : c.classSet,
      status: c.status,
      amount: c.amount,
      date: c.createdAt,
    }))
    return ok({ items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: all.length })
  })

function withContribution<T>(id: string, run: (c: Contribution, projectTitle: string) => ApiResult<T>): ApiResult<T> {
  return withSchool<T>((a) => {
    const found = mySchoolContributions(a).find(({ c }) => c.id === id)
    return found ? run(found.c, found.projectTitle) : fail('Pledge not found', 404)
  })
}

export const markReceived = (id: string, receivedAt: string, note: string) =>
  withContribution(id, (c) => {
    if (c.status !== 'pledged') return fail('Only a pledged contribution can be marked received.', 409)
    if (!note.trim()) return fail('Add a note.', 422)
    c.status = 'received'
    c.receivedAt = receivedAt
    save()
    return ok({ status: 'received' as const, receivedAt })
  })

export const markCancelled = (id: string) =>
  withContribution(id, (c) => {
    if (c.status !== 'pledged') return fail('Only a pledged contribution can be cancelled.', 409)
    c.status = 'cancelled'
    save()
    return ok({ status: 'cancelled' as const })
  })

/** Anonymous gifts are left out, as the reference says. */
export const donors = (search = ''): ApiResult<MyDonor[]> =>
  withSchool((a) => {
    const byKey = new Map<string, MyDonor>()
    for (const { c } of mySchoolContributions(a)) {
      if (c.anonymous || c.status === 'cancelled') continue
      const key = clean(c.email)
      const d = byKey.get(key)
      if (d) {
        d.totalGiven += c.amount
      } else {
        byKey.set(key, {
          donorKey: key,
          name: c.fullName ?? '',
          classSet: c.classSet,
          totalGiven: c.amount,
          lastGiftAt: c.createdAt,
          lastContributionId: c.id,
        })
      }
    }
    const q = clean(search)
    const all = [...byKey.values()]
    return ok(q ? all.filter((d) => clean(`${d.name} ${d.classSet ?? ''}`).includes(q)) : all)
  })

export const projectDonors = (projectId: string): ApiResult<ProjectDonor[]> =>
  withProject(projectId, (p) =>
    ok(
      contributionsOf(p.id)
        .sort((x, y) => y.createdAt.localeCompare(x.createdAt))
        .map((c) => ({
          contributionId: c.id,
          name: c.anonymous ? 'Anonymous Supporter' : c.fullName ?? '',
          email: c.anonymous ? null : c.email,
          amount: c.amount,
          date: c.createdAt,
          status: c.status,
          isAnonymous: c.anonymous,
        })),
    ),
  )

const latestRequest = (schoolId: string) => {
  const found = store()
    .changeRequests.filter((r) => r.schoolId === schoolId)
    .sort((x, y) => y.createdAt.localeCompare(x.createdAt))[0]
  if (!found) return null
  const { schoolId: _schoolId, ...request } = found
  void _schoolId
  return request
}

export const profile = (): ApiResult<MySchoolProfile> =>
  withSchool((a) =>
    ok({
      name: a.name,
      logoUrl: a.logoUrl,
      address: a.address,
      contactPerson: a.contactPerson,
      status: statusOf(a),
      latestChangeRequest: latestRequest(a.schoolId),
      firstSetYear: a.graduationYears?.from ?? null,
      lastSetYear: a.graduationYears?.to ?? null,
    }),
  )

/** For the contribute page: undefined when the school isn't a mock account. */
export const graduationYearsOf = (schoolId: string) => {
  const a = store().accounts.find((x) => x.schoolId === schoolId)
  return a ? (a.graduationYears ?? null) : undefined
}

export const saveGraduationYears = ({ firstSetYear: from, lastSetYear: to }: GraduationYearsInput): ApiResult<GraduationYearsInput> =>
  withSchool((a) => {
    const thisYear = new Date().getFullYear()
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1950 || to > thisYear) {
      return fail(`Choose years between 1950 and ${thisYear}.`, 400)
    }
    if (from > to) return fail('The first year must come before the last.', 400)
    a.graduationYears = { from, to }
    save()
    return ok({ firstSetYear: from, lastSetYear: to })
  })

/**
 * Every detail change waits for the admin. Nothing on the account changes
 * here, so projects, pledges and receipts keep the current details.
 */
export const requestDetailsChange = (input: SchoolDetailsChangeInput): ApiResult<SchoolChangeRequest> =>
  withSchool((a) => {
    const now: [SchoolDetailField, string, string | undefined][] = [
      ['name', a.name, input.name],
      ['address', a.address, input.address],
      ['contactName', a.contactPerson.fullName, input.contactPerson?.fullName],
      ['contactRole', a.contactPerson.role, input.contactPerson?.role],
      ['email', a.contactPerson.email, input.contactPerson?.email],
      ['phone', a.contactPerson.phone, input.contactPerson?.phone],
    ]
    const changes = now
      .filter(([field, from, to]) => {
        if (to === undefined || to.trim() === '') return false
        // Phones are stored in more than one format.
        const same = (x: string) => (field === 'phone' ? x.replace(/\s/g, '') : x.trim())
        return same(to) !== same(from)
      })
      .map(([field, from, to]) => ({ field, from, to: to!.trim() }))
    if (changes.length === 0) return fail('Nothing has changed.', 400)
    if (changes.some((c) => c.field === 'name') && !input.reason.trim()) {
      return fail('Say why the name is changing.', 400)
    }
    const s = store()
    // A new request replaces the one still waiting.
    s.changeRequests = s.changeRequests.filter((r) => !(r.schoolId === a.schoolId && r.status === 'pending'))
    const request: SchoolChangeRequest = {
      requestId: newId('r'),
      status: 'pending',
      createdAt: new Date().toISOString(),
      reason: input.reason.trim(),
      changes,
      adminNote: null,
    }
    s.changeRequests.push({ ...request, schoolId: a.schoolId })
    save()
    return ok(request)
  })

export const withdrawChangeRequest = (requestId: string): ApiResult<null> =>
  withSchool((a) => {
    const s = store()
    const found = s.changeRequests.find((r) => r.requestId === requestId && r.schoolId === a.schoolId)
    if (!found) return fail('Request not found', 404)
    if (found.status !== 'pending') return fail('The admin has already decided on this request.', 409)
    s.changeRequests = s.changeRequests.filter((r) => r !== found)
    save()
    return ok(null)
  })

export const uploadLogo = (file: File) =>
  withSchool((a) => {
    a.logoUrl = URL.createObjectURL(file)
    save()
    return ok({ logoUrl: a.logoUrl })
  })

// Pledge inbox

function inboxItem(c: Contribution, projectTitle: string): InboxItem {
  const last = c.emails[c.emails.length - 1]
  return {
    contributionId: c.id,
    reference: c.reference,
    projectTitle,
    donorDisplayName: c.anonymous ? 'Anonymous Supporter' : [c.fullName, c.classSet].filter(Boolean).join(' · '),
    amount: c.amount,
    status: c.status,
    lastEmailPreview: last ? `${last.subject}: ${last.body}` : null,
    lastEmailAt: last?.sentAt ?? null,
    emailsSent: c.emails.length,
    createdAt: c.createdAt,
  }
}

export const inbox = (filter: InboxFilter, page = 1): ApiResult<InboxPage> =>
  withSchool((a) => {
    const all = mySchoolContributions(a)
      .filter(({ c }) =>
        filter === 'all' ? true : filter === 'to_email' ? c.emails.length === 0 && c.status === 'pledged' : c.status === filter,
      )
      .map(({ c, projectTitle }) => inboxItem(c, projectTitle))
    return ok({ items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: all.length })
  })

export const toEmailCount = () =>
  withSchool((a) => ok({ toEmail: mySchoolContributions(a).filter(({ c }) => c.emails.length === 0 && c.status === 'pledged').length }))

export const pledgeDetail = (id: string): ApiResult<PledgeDetail> =>
  withContribution(id, (c, projectTitle) =>
    ok({
      receipt: {
        reference: c.reference,
        amount: c.amount,
        projectTitle,
        donorDisplayName: inboxItem(c, projectTitle).donorDisplayName,
        dedication: c.dedication,
        createdAt: c.createdAt,
        status: c.status,
      },
      emails: c.emails,
    }),
  )

export const sendEmail = (id: string, e: NewDonorEmail) =>
  withContribution(id, (c) => {
    const sent: PledgeEmail = { id: newId('e'), subject: e.subject, body: e.body, sentAt: new Date().toISOString(), deliveryStatus: 'sent' }
    c.emails.push(sent)
    save()
    return ok({ id: sent.id, sentAt: sent.sentAt, deliveryStatus: sent.deliveryStatus })
  })

export const pledgeReceipt = (id: string) =>
  withContribution<{ c: Contribution; projectTitle: string }>(id, (c, projectTitle) => ok({ c, projectTitle }))

export const categoryName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? null
