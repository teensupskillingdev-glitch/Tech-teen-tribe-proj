// Admin mock data, shaped like the real responses in the API reference.
// It lives in localStorage so decisions (approve, mark received, notes)
// survive a reload. Clear "af-admin-mock-store-v5" to start over.
//
// Sign in with admin@alumnifund.example / password123.
import type { ApiResult } from './client'
import type {
  AdminAttentionItems,
  AdminCategory,
  AdminNote,
  AdminOverviewStats,
  BudgetItem,
  ContributionStatus,
  CurrentUser,
  MfaEnrollment,
  MfaStep,
  ModerationListItem,
  NewAdminNote,
  NoteFilter,
  NoteKind,
  NoteSubject,
  ProjectForReview,
  ProjectStatus,
  ReviewChecks,
  SchoolChangeRequest,
  SitePage,
  SitePageSection,
  SitePageSlug,
  SchoolDocType,
  SchoolDocument,
  SchoolForVerification,
  SchoolListItem,
  SchoolStatus,
  TransactionDetail,
  TransactionListItem,
  TransactionPage,
} from './types'
import classroomReading from '../assets/mock/classroom-reading.jpg'
import classroomEmpty from '../assets/mock/classroom-empty.jpg'
import classroomRepairs from '../assets/mock/classroom-repairs.jpg'
import classroomPupils from '../assets/mock/classroom-pupils.jpg'
import roofSurvey from '../assets/mock/roof-survey.jpg'

export const MOCK_EMAIL = 'admin@alumnifund.example'
export const MOCK_PASSWORD = 'password123'
const ADMIN: CurrentUser = { id: 'admin-1', email: MOCK_EMAIL, username: 'Admin', role: 'admin', schoolId: null }
const SESSION_KEY = 'af-admin-mock-session'
const STORE_KEY = 'af-admin-mock-store-v6'
export const PAGE_SIZE = 10

const DAY = 86_400_000
const daysAgo = (n: number) => new Date(Date.now() - n * DAY).toISOString()
const dayOnly = (n: number) => daysAgo(n).slice(0, 10)

// ---------------------------------------------------------------------------
// Seed

type MockSchool = SchoolForVerification
type MockProject = ProjectForReview & { schoolName: string }
type MockContribution = TransactionListItem & {
  receivedAt: string | null
  reasons: string | null
  giver: string
  /** when the school first emailed the giver through the Inbox */
  schoolEmailedAt: string | null
}
type MockNote = AdminNote & { subjectType: NoteSubject['type']; subjectId: string }

type Store = {
  schools: MockSchool[]
  changeRequests: SchoolChangeRequest[]
  projects: MockProject[]
  contributions: MockContribution[]
  notes: MockNote[]
  categories: { id: string; name: string }[]
  pages: Record<SitePageSlug, SitePage>
  /** projects approved in this browser, for the "this month" figures */
  approvedProjects: number
}

const doc = (id: string, docType: SchoolDocType, fileName: string, size: number, isValid = false): SchoolDocument => ({
  id,
  docType,
  fileName,
  size,
  isValid,
})

function school(
  id: string,
  name: string,
  city: string,
  status: SchoolStatus,
  registered: number,
  extra: {
    reg: string
    address: string
    email: string
    phone: string
    contact: [string, string]
    type?: 'private' | 'public'
    note?: string
    valid?: boolean
  },
): MockSchool {
  const v = extra.valid ?? status === 'approved'
  return {
    school: {
      id,
      name,
      schoolType: extra.type ?? 'public',
      registrationNumber: extra.reg,
      address: extra.address,
      city,
      email: extra.email,
      phone: extra.phone,
      status,
      registeredAt: daysAgo(registered),
      reviewerNote: extra.note ?? null,
    },
    contactPerson: { name: extra.contact[0], role: extra.contact[1] },
    documents: [
      doc(`${id}-d1`, 'registration_certificate', 'registration-certificate.pdf', 1_258_291, v),
      doc(`${id}-d2`, 'accreditation', 'accreditation.docx', 655_360, v),
      doc(`${id}-d3`, 'proof_of_address', 'proof-of-address.pdf', 901_120, v),
    ],
  }
}

function seedSchools(): MockSchool[] {
  return [
    school('s-makoko-primary', 'Makoko Community Primary', 'Lagos', 'pending', 1, {
      reg: 'RC-1048213',
      address: '12 School Road, Makoko, Lagos',
      email: 'principal@makokoprimary.example',
      phone: '+2348000000001',
      contact: ['Ngozi Okafor', 'Head teacher'],
    }),
    school('s-greenfield', 'Greenfield Academy', 'Ibadan', 'approved', 64, {
      reg: 'RC-0937112',
      address: '4 Ring Road, Ibadan',
      email: 'office@greenfield.example',
      phone: '+2348000000002',
      contact: ['Adaeze Okafor', 'Principal'],
      type: 'private',
    }),
    school('s-bright-future', 'Bright Future College', 'Abuja', 'declined', 20, {
      reg: 'RC-1120458',
      address: '9 Unity Close, Garki, Abuja',
      email: 'admin@brightfuture.example',
      phone: '+2348000000003',
      contact: ['Musa Bello', 'Proprietor'],
      type: 'private',
      note: 'The registration certificate belongs to a different school.',
      valid: false,
    }),
    school('s-st-marys', "St. Mary's Girls Secondary", 'Enugu', 'pending', 3, {
      reg: 'RC-0758831',
      address: '21 Ogui Road, Enugu',
      email: 'principal@stmarys.example',
      phone: '+2348000000004',
      contact: ['Sister Chioma Eze', 'Principal'],
    }),
    school('s-unity', 'Unity High School', 'Kano', 'approved', 120, {
      reg: 'RC-0611204',
      address: '3 Zoo Road, Kano',
      email: 'office@unityhigh.example',
      phone: '+2348000000005',
      contact: ['Aminu Sani', 'Vice principal'],
    }),
    school('s-riverside', 'Riverside Model School', 'Port Harcourt', 'changes_requested', 9, {
      reg: 'RC-1002397',
      address: '18 Aba Road, Port Harcourt',
      email: 'head@riverside.example',
      phone: '+2348000000006',
      contact: ['Tamuno Briggs', 'Head teacher'],
      note: 'The accreditation copy is cut off. Please upload a full-page scan.',
      valid: false,
    }),
    school('s-makoko-secondary', 'Makoko Secondary School', 'Lagos', 'approved', 200, {
      reg: 'RC-0488120',
      address: '7 Waterside Lane, Makoko, Lagos',
      email: 'principal@makoko.example',
      phone: '+2348000000000',
      contact: ['Folake Adebayo', 'Principal'],
    }),
    school('s-hilltop', 'Hilltop Grammar School', 'Jos', 'pending', 6, {
      reg: 'RC-0893346',
      address: '2 Rayfield Road, Jos',
      email: 'office@hilltop.example',
      phone: '+2348000000007',
      contact: ['Daniel Gyang', 'Bursar'],
      type: 'private',
    }),
  ]
}

let budgetSeq = 0
const lines = (rows: [string, number, number][]): BudgetItem[] =>
  rows.map(([item, quantity, unitCost]) => ({ id: `b${++budgetSeq}`, item, quantity, unitCost }))

function project(
  id: string,
  title: string,
  school: { id: string; name: string },
  category: string,
  submitted: number,
  pitch: string,
  budget: [string, number, number][],
  images: string[],
  targetOffset = 0,
  completionDays = 120,
): MockProject {
  const budgetItems = lines(budget)
  const budgetTotal = budgetItems.reduce((sum, b) => sum + b.quantity * b.unitCost, 0)
  return {
    project: {
      id,
      title,
      pitch,
      category,
      targetAmount: budgetTotal + targetOffset,
      targetCompletionDate: dayOnly(-completionDays),
      status: 'pending_review',
      submittedAt: daysAgo(submitted),
    },
    budgetItems,
    budgetTotal,
    media: images.map((url, i) => ({ id: `${id}-m${i + 1}`, url, type: 'image' as const })),
    school: { ...school, status: 'approved' },
    checklist: { checks: {}, note: null },
    schoolName: school.name,
  }
}

function seedProjects(): MockProject[] {
  const greenfield = { id: 's-greenfield', name: 'Greenfield Academy' }
  const unity = { id: 's-unity', name: 'Unity High School' }
  const makoko = { id: 's-makoko-secondary', name: 'Makoko Secondary School' }
  return [
    project(
      'p-library',
      'Library Renovation',
      makoko,
      'Library/Labs',
      1,
      'Our library has had **no new books since 2015** and the roof leaks onto the shelves. We will:\n\n1. Fix the roof\n2. Add shelves\n3. Buy 600 books\n\nSo every class gets *a weekly reading period*. See the [book list](https://example.com/book-list).',
      [
        ['Roof repair', 1, 2_400_000],
        ['Shelving units', 12, 150_000],
        ['Books', 600, 7_000],
      ],
      [classroomReading, classroomEmpty, roofSurvey],
    ),
    project(
      'p-science-lab',
      'Science Lab Equipment',
      unity,
      'Library/Labs',
      2,
      'Our SS2 students learn chemistry from the textbook only. Basic lab equipment and safe storage will let them run the practicals the WAEC syllabus expects.',
      [
        ['Lab benches', 6, 350_000],
        ['Glassware sets', 20, 45_000],
        ['Chemical storage cabinet', 1, 600_000],
      ],
      [classroomPupils, classroomEmpty],
    ),
    project(
      'p-roof',
      'Classroom Roof Repair',
      greenfield,
      'Renovation',
      4,
      'Three classrooms flood every rainy season. New roofing sheets and gutters will keep 240 pupils dry and in class.',
      [
        ['Roofing sheets', 180, 18_000],
        ['Gutters and downpipes', 1, 750_000],
        ['Labour', 1, 1_200_000],
      ],
      [roofSurvey, classroomRepairs],
      250_000,
    ),
    project(
      'p-computer-lab',
      'Computer Lab',
      makoko,
      'Library/Labs',
      5,
      'Our 600 pupils share eight old computers. A new lab with twenty machines, a stable power supply and a trained teacher will let every class learn digital skills each week.',
      [
        ['Desktop computers', 20, 250_000],
        ['Inverter and batteries', 1, 1_500_000],
        ['Teacher training', 1, 500_000],
      ],
      [classroomPupils],
      0,
      30,
    ),
    project(
      'p-toilets',
      'New Toilet Block',
      unity,
      'Water & sanitation',
      7,
      'Over 900 pupils share four toilets. A new eight-cubicle block with running water will keep pupils healthy and in school.',
      [
        ['Building works', 1, 4_200_000],
        ['Plumbing and water tank', 1, 1_300_000],
      ],
      [classroomRepairs, classroomEmpty, classroomReading],
    ),
  ]
}

const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function reference(n: number) {
  let s = 'T'
  let x = n * 7919 + 104729
  for (let i = 0; i < 12; i++) {
    s += REF_CHARS[x % REF_CHARS.length]
    x = Math.floor(x / 3) + i * 31 + n
  }
  return s
}

function seedContributions(): MockContribution[] {
  const projects: [string, string][] = [
    ['Classroom Roof Repair', 'Makoko Secondary School'],
    ['Perimeter Fence', 'Makoko Secondary School'],
    ['Sports Field Upgrade', 'Makoko Secondary School'],
    ['Library Renovation', 'Greenfield Academy'],
    ['Borehole and Water Tanks', 'Unity High School'],
  ]
  const givers = ['Tech Teen Tribes', 'Funmi Adeyemi', 'Chinedu Okeke', 'Ifeanyi Obi', 'Anonymous (Bola Ade)', "Class of '04"]
  const amounts = [3_000_000, 250_000, 1_500_000, 500_000, 4_000_000, 120_000, 2_000_000, 800_000, 6_500_000, 75_000]
  const items: MockContribution[] = []
  for (let i = 0; i < 24; i++) {
    const [projectTitle, schoolName] = projects[i % projects.length]
    const age = 1 + i * 3
    let status: ContributionStatus = i % 4 === 1 ? 'pledged' : i % 7 === 6 ? 'cancelled' : 'received'
    if (i === 0) status = 'pledged'
    const missedReceipt = i === 5 || i === 13
    items.push({
      id: `c${i + 1}`,
      reference: reference(i + 1),
      projectTitle,
      schoolName,
      amount: amounts[i % amounts.length],
      date: daysAgo(age),
      status,
      receiptSentAt: missedReceipt ? null : daysAgo(age),
      receivedAt: status === 'received' ? daysAgo(Math.max(0, age - 2)) : null,
      reasons:
        status === 'cancelled'
          ? 'The giver could not complete the transfer.'
          : missedReceipt
            ? "The receipt email to the school bounced, so the school hasn't seen this pledge."
            : status === 'pledged'
              ? 'Waiting for the school to confirm the money arrived.'
              : null,
      giver: givers[i % givers.length],
      // The school has emailed most pledgers; the newest pledge not yet.
      schoolEmailedAt: status === 'pledged' && i > 0 ? daysAgo(Math.max(0, age - 1)) : null,
    })
  }
  return items
}

function seedNotes(): MockNote[] {
  const note = (
    id: string,
    subjectType: NoteSubject['type'],
    subjectId: string,
    subjectName: string,
    kind: NoteKind,
    body: string,
    created: number,
    followUp: number | null,
    isDone = false,
  ): MockNote => ({
    id,
    subjectType,
    subjectId,
    subjectName,
    kind,
    body,
    followUpDate: followUp === null ? null : dayOnly(followUp),
    isDone,
    authorName: 'Admin',
    createdAt: daysAgo(created),
  })
  return [
    note('n1', 'school', 's-makoko-secondary', 'Makoko Secondary School', 'follow_up', 'Called the bursar about the pledge from Chinedu: they will check the bank statement.', 1, -2),
    note('n2', 'donor', 'd-tech-teen-tribes', 'Tech Teen Tribes', 'satisfaction', 'Asked how the donation experience went. Happy, would like updates by email.', 2, null),
    note('n3', 'school', 's-greenfield', 'Greenfield Academy', 'call', "Pledge still not marked received after 4 days. Call the bursar and confirm the transfer arrived.", 6, 2),
    note('n4', 'school', 's-makoko-primary', 'Makoko Community Primary', 'email', 'Head teacher says the accreditation copy is cut off. Ask for a full-page scan.', 3, -4),
    note('n5', 'school', 's-unity', 'Unity High School', 'site_visit', 'Visited the new classroom block. Roof done, pupils back in class.', 20, 10, true),
  ]
}

function seed(): Store {
  return {
    schools: seedSchools(),
    changeRequests: [
      {
        id: 'cr1',
        schoolId: 's-greenfield',
        schoolName: 'Greenfield Academy',
        createdAt: daysAgo(2),
        reason: 'Our new signboard and letterhead include the city.',
        changes: [{ field: 'name', from: 'Greenfield Academy', to: 'Greenfield Academy, Ibadan' }],
      },
      {
        id: 'cr2',
        schoolId: 's-unity',
        schoolName: 'Unity High School',
        createdAt: daysAgo(1),
        reason: 'We have a new principal.',
        changes: [
          { field: 'contactName', from: 'Aminu Sani', to: 'Hauwa Garba' },
          { field: 'contactRole', from: 'Vice principal', to: 'Principal' },
          { field: 'phone', from: '+2348000000005', to: '+2348000000015' },
        ],
      },
    ],
    projects: seedProjects(),
    contributions: seedContributions(),
    notes: seedNotes(),
    categories: [
      { id: 'infrastructure', name: 'Infrastructure' },
      { id: 'technology', name: 'Technology' },
      { id: 'scholarships', name: 'Scholarships' },
      { id: 'sports', name: 'Sports' },
      { id: 'library-labs', name: 'Library/Labs' },
    ],
    pages: {
      help: {
        slug: 'help',
        sections: [{ title: 'Do I pay on this site?', body: 'No. You pledge here, then the school contacts you about payment.' }],
        updatedAt: daysAgo(3),
      },
      terms: { slug: 'terms', sections: [], updatedAt: null },
    },
    approvedProjects: 0,
  }
}

let cache: Store | null = null
function store(): Store {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return (cache = JSON.parse(raw) as Store)
  } catch {
    // fall through to a fresh seed
  }
  return (cache = seed())
}
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store()))
  } catch {
    // storage full: changes last until reload
  }
}

// ---------------------------------------------------------------------------
// Helpers

const ok = <T>(data: T): ApiResult<T> => ({ data, error: null })
const fail = <T>(message: string, status = 400): ApiResult<T> => ({ data: null, error: { message, status } })
export const delayed = <T>(result: ApiResult<T>, ms = 300) =>
  new Promise<ApiResult<T>>((resolve) => setTimeout(() => resolve(structuredClone(result)), ms))

const signedIn = () => localStorage.getItem(SESSION_KEY) === '1'
const guard = <T>(fn: () => ApiResult<T>): ApiResult<T> => (signedIn() ? fn() : fail('Sign in required', 401))
const withinDays = (iso: string | null, days: number) => !!iso && Date.now() - new Date(iso).getTime() <= days * DAY

// ---------------------------------------------------------------------------
// Sign-in

export const auth = {
  currentUser: (): ApiResult<CurrentUser> => (signedIn() ? ok(ADMIN) : fail('Sign in required', 401)),
  login(email: string, password: string): ApiResult<{ user: CurrentUser }> {
    if (email.trim().toLowerCase() !== MOCK_EMAIL || password !== MOCK_PASSWORD) {
      return fail('Wrong login details', 401)
    }
    localStorage.setItem(SESSION_KEY, '1')
    localStorage.removeItem(MFA_PASSED_KEY)
    return ok({ user: ADMIN })
  },
  logout() {
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(MFA_PASSED_KEY)
  },
}

// Two-step sign-in. The first sign-in sets up a (pretend) authenticator app;
// after that every sign-in asks for a code. The mock code is always 123456.
// Clear "af-admin-mock-mfa-app" to see the setup screen again.
export const MOCK_MFA_CODE = '123456'
const MFA_APP_KEY = 'af-admin-mock-mfa-app'
const MFA_PASSED_KEY = 'af-admin-mock-mfa-passed'
const MOCK_FACTOR_ID = 'mock-totp'
const MOCK_SECRET = 'JBSWY3DPEHPK3PXPMOCK2FA0'

const mockQr = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#fff"/><rect x="12" y="12" width="156" height="156" fill="none" stroke="#1d2939" stroke-width="4" stroke-dasharray="10 8"/><text x="90" y="82" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#1d2939">Mock QR code</text><text x="90" y="106" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#4b6178">Code: ${MOCK_MFA_CODE}</text></svg>`,
)}`

export const mfa = {
  step: (): ApiResult<MfaStep> => {
    if (!signedIn()) return fail('Sign in required', 401)
    if (localStorage.getItem(MFA_PASSED_KEY) === '1') return ok({ kind: 'done' })
    return localStorage.getItem(MFA_APP_KEY) === 'verified'
      ? ok({ kind: 'verify', factorId: MOCK_FACTOR_ID })
      : ok({ kind: 'enroll' })
  },
  enroll: (): ApiResult<MfaEnrollment> => {
    if (!signedIn()) return fail<MfaEnrollment>('Sign in required', 401)
    localStorage.setItem(MFA_APP_KEY, 'unverified')
    return ok({ factorId: MOCK_FACTOR_ID, qrCode: mockQr, secret: MOCK_SECRET })
  },
  verify: (factorId: string, code: string): ApiResult<null> => {
    if (!signedIn()) return fail('Sign in required', 401)
    if (factorId !== MOCK_FACTOR_ID || code !== MOCK_MFA_CODE) {
      return fail("That code didn't work. Check the app and try again.", 401)
    }
    localStorage.setItem(MFA_APP_KEY, 'verified')
    localStorage.setItem(MFA_PASSED_KEY, '1')
    return ok(null)
  },
}

// ---------------------------------------------------------------------------
// Overview

export const overviewStats = () =>
  guard<AdminOverviewStats>(() => {
    const s = store()
    const received = s.contributions.filter((c) => c.status === 'received')
    return ok({
      totalReceived: received.reduce((sum, c) => sum + c.amount, 0),
      receivedThisMonth: received.filter((c) => withinDays(c.receivedAt, 30)).reduce((sum, c) => sum + c.amount, 0),
      totalPledged: s.contributions.filter((c) => c.status === 'pledged').reduce((sum, c) => sum + c.amount, 0),
      activeProjects: 41 + s.approvedProjects,
      projectsThisMonth: 6 + s.approvedProjects,
      pendingSchools: s.schools.filter((x) => x.school.status === 'pending').length,
      pendingProjects: s.projects.filter((p) => p.project.status === 'pending_review').length,
    })
  })

export const attentionItems = () =>
  guard<AdminAttentionItems>(() => {
    const s = store()
    const schoolVerifications = s.schools.filter((x) => x.school.status === 'pending').length
    const projectApprovals = s.projects.filter((p) => p.project.status === 'pending_review').length
    // Decided: a pledge needs following up once the school has emailed the
    // giver and the money hasn't been marked received.
    const pledgeFollowUps = s.contributions.filter((c) => c.status === 'pledged' && !!c.schoolEmailedAt).length
    return ok({
      total: schoolVerifications + projectApprovals + pledgeFollowUps,
      schoolVerifications,
      projectApprovals,
      pledgeFollowUps,
      receivedThisWeek: s.contributions
        .filter((c) => c.status === 'received' && withinDays(c.receivedAt, 7))
        .reduce((sum, c) => sum + c.amount, 0),
    })
  })

// ---------------------------------------------------------------------------
// School verification

const findSchool = (id: string) => store().schools.find((x) => x.school.id === id)

export const schools = {
  list: (status: SchoolStatus | '') =>
    guard<SchoolListItem[]>(() =>
      ok(
        store()
          .schools.filter((x) => !status || x.school.status === status)
          .sort((a, b) => b.school.registeredAt.localeCompare(a.school.registeredAt))
          .map(({ school: x }) => ({ id: x.id, name: x.name, city: x.city, registeredAt: x.registeredAt, status: x.status })),
      ),
    ),
  get: (id: string) =>
    guard<SchoolForVerification>(() => {
      const found = findSchool(id)
      return found ? ok(found) : fail('School not found', 404)
    }),
  documentUrl: (documentId: string) =>
    guard<{ url: string; expiresAt: string }>(() => {
      const document = store()
        .schools.flatMap((x) => x.documents)
        .find((d) => d.id === documentId)
      if (!document) return fail('Document not found', 404)
      // A stand-in page for the signed URL the server will return.
      const html = `<!doctype html><meta charset="utf-8"><title>${document.fileName}</title><body style="font:16px system-ui;padding:40px;color:#0f1b2d"><h1 style="font-size:20px">${document.fileName}</h1><p>Sample document. The real file opens from a signed URL that expires in a few minutes.</p></body>`
      const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
      return ok({ url, expiresAt: new Date(Date.now() + 5 * 60_000).toISOString() })
    }),
  markDocumentValid: (documentId: string, isValid: boolean) =>
    guard<SchoolDocument>(() => {
      const document = store()
        .schools.flatMap((x) => x.documents)
        .find((d) => d.id === documentId)
      if (!document) return fail('Document not found', 404)
      document.isValid = isValid
      save()
      return ok(document)
    }),
  decide(id: string, status: SchoolStatus, note: string) {
    return guard<{ status: SchoolStatus }>(() => {
      const found = findSchool(id)
      if (!found) return fail('School not found', 404)
      found.school.status = status
      found.school.reviewerNote = note.trim() || null
      save()
      return ok({ status })
    })
  },
  changeRequests: () => guard<SchoolChangeRequest[]>(() => ok(store().changeRequests)),
  /**
   * Approving updates the school's details only. Its status, projects and
   * pledges are left as they are.
   */
  resolveChangeRequest: (requestId: string, decision: 'approve' | 'reject', note: string) =>
    guard<SchoolChangeRequest>(() => {
      const s = store()
      const request = s.changeRequests.find((r) => r.id === requestId)
      if (!request) return fail('Request not found', 404)
      if (decision === 'reject' && !note.trim()) return fail('Write why the change is rejected.', 400)
      const found = findSchool(request.schoolId)
      if (decision === 'approve' && found) {
        for (const c of request.changes) {
          if (c.field === 'name') found.school.name = c.to
          else if (c.field === 'address') found.school.address = c.to
          else if (c.field === 'email') found.school.email = c.to
          else if (c.field === 'phone') found.school.phone = c.to
          else if (c.field === 'contactName') found.contactPerson.name = c.to
          else found.contactPerson.role = c.to
        }
        // A new name shows everywhere: on the school's projects and on every
        // pledge to them, past ones included. Mock pledges hold only the
        // name, so they are matched on the old one.
        const name = request.changes.find((c) => c.field === 'name')
        if (name) {
          for (const p of s.projects) {
            if (p.school.id !== request.schoolId) continue
            p.school.name = name.to
            p.schoolName = name.to
          }
          for (const c of s.contributions) if (c.schoolName === name.from) c.schoolName = name.to
        }
      }
      s.changeRequests = s.changeRequests.filter((r) => r.id !== requestId)
      save()
      return ok(request)
    }),
}

// ---------------------------------------------------------------------------
// Project moderation

const findProject = (id: string) => store().projects.find((p) => p.project.id === id)

export const projects = {
  list: (status: ProjectStatus) =>
    guard<ModerationListItem[]>(() =>
      ok(
        store()
          .projects.filter((p) => p.project.status === status)
          .sort((a, b) => (b.project.submittedAt ?? '').localeCompare(a.project.submittedAt ?? ''))
          .map((p) => ({
            id: p.project.id,
            title: p.project.title,
            schoolName: p.schoolName,
            targetAmount: p.project.targetAmount,
            submittedAt: p.project.submittedAt ?? '',
            status: p.project.status,
          })),
      ),
    ),
  get: (id: string) =>
    guard<ProjectForReview>(() => {
      const found = findProject(id)
      if (!found) return fail('Project not found', 404)
      const { schoolName: _schoolName, ...review } = found
      void _schoolName
      return ok(review)
    }),
  saveChecklist: (id: string, checks: ReviewChecks, note: string) =>
    guard<ProjectForReview['checklist']>(() => {
      const found = findProject(id)
      if (!found) return fail('Project not found', 404)
      found.checklist = { checks, note: note || null }
      save()
      return ok(found.checklist)
    }),
  decide(id: string, status: ProjectStatus) {
    return guard<{ status: ProjectStatus; publishedAt?: string }>(() => {
      const s = store()
      const found = findProject(id)
      if (!found) return fail('Project not found', 404)
      if (found.project.status !== 'pending_review') return fail('This project is no longer waiting for review', 409)
      found.project.status = status
      if (status === 'active') s.approvedProjects += 1
      save()
      return ok(status === 'active' ? { status, publishedAt: new Date().toISOString() } : { status })
    })
  },
}

// ---------------------------------------------------------------------------
// Transactions

const findContribution = (id: string) => store().contributions.find((c) => c.id === id)
const toListItem = ({ id, reference, projectTitle, schoolName, amount, date, status, receiptSentAt }: MockContribution): TransactionListItem => ({
  id,
  reference,
  projectTitle,
  schoolName,
  amount,
  date,
  status,
  receiptSentAt,
})

export const transactions = {
  list: (status: ContributionStatus | '', page: number) =>
    guard<TransactionPage>(() => {
      const all = store().contributions
      const matching = all.filter((c) => !status || c.status === status).sort((a, b) => b.date.localeCompare(a.date))
      const sum = (st: ContributionStatus) => all.filter((c) => c.status === st).reduce((n, c) => n + c.amount, 0)
      return ok({
        totalReceived: sum('received'),
        totalPledged: sum('pledged'),
        items: matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toListItem),
        total: matching.length,
      })
    }),
  get: (id: string) =>
    guard<TransactionDetail>(() => {
      const c = findContribution(id)
      if (!c) return fail('Transaction not found', 404)
      return ok({
        reference: c.reference,
        projectTitle: c.projectTitle,
        amount: c.amount,
        status: c.status,
        receiptSentAt: c.receiptSentAt,
        receivedAt: c.receivedAt,
        reasons: c.reasons,
        schoolName: c.schoolName,
        date: c.date,
      })
    }),
  resendReceipt: (id: string) =>
    guard<{ sentAt: string }>(() => {
      const c = findContribution(id)
      if (!c) return fail('Transaction not found', 404)
      c.receiptSentAt = new Date().toISOString()
      if (c.status === 'pledged') c.reasons = 'Waiting for the school to confirm the money arrived.'
      save()
      return ok({ sentAt: c.receiptSentAt })
    }),
  markReceived: (id: string, receivedAt: string, note: string) =>
    guard<{ status: 'received'; receivedAt: string; markedBy: string }>(() => {
      const c = findContribution(id)
      if (!c) return fail('Transaction not found', 404)
      if (c.status !== 'pledged') return fail('Only a pledged contribution can be marked received', 409)
      if (!note.trim()) return fail('A note is required', 422)
      c.status = 'received'
      c.receivedAt = new Date(receivedAt).toISOString()
      c.reasons = `Marked received by an admin: ${note.trim()}`
      save()
      return ok({ status: 'received' as const, receivedAt: c.receivedAt, markedBy: ADMIN.username ?? ADMIN.email })
    }),
  cancel: (id: string, reason: string) =>
    guard<{ status: 'cancelled' }>(() => {
      const c = findContribution(id)
      if (!c) return fail('Transaction not found', 404)
      if (c.status !== 'pledged') return fail('Only a pledged contribution can be cancelled', 409)
      c.status = 'cancelled'
      c.reasons = reason.trim()
      save()
      return ok({ status: 'cancelled' as const })
    }),
}

// ---------------------------------------------------------------------------
// Notes

/** Schools, and givers by name (admins may see anonymous givers' names). */
function allSubjects(): NoteSubject[] {
  const s = store()
  const donors = [...new Set(s.contributions.map((c) => c.giver))].map((name) => ({
    type: 'donor' as const,
    id: `d-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name,
  }))
  return [...s.schools.map((x) => ({ type: 'school' as const, id: x.school.id, name: x.school.name })), ...donors]
}

// "Due" (decided): the follow-up date is past, today, or within the next 2 days.
const isDue = (n: MockNote) => !n.isDone && !!n.followUpDate && n.followUpDate <= dayOnly(-2)

export const notes = {
  list: (filter: NoteFilter) =>
    guard<AdminNote[]>(() =>
      ok(
        store()
          .notes.filter((n) => (filter === 'done' ? n.isDone : filter === 'follow_up_due' ? isDue(n) : true))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(({ subjectType: _t, subjectId: _i, ...n }) => {
            void _t
            void _i
            return n
          }),
      ),
    ),
  subjects: (query: string) =>
    guard<NoteSubject[]>(() => {
      const q = query.trim().toLowerCase()
      return ok(allSubjects().filter((x) => !q || x.name.toLowerCase().includes(q)).slice(0, 8))
    }),
  create: (input: NewAdminNote) =>
    guard<AdminNote>(() => {
      const subject = allSubjects().find((x) => x.id === input.subjectId && x.type === input.subjectType)
      if (!subject) return fail('Choose who the note is about')
      if (!input.body.trim()) return fail('Write the note first')
      const note: MockNote = {
        id: `n${Date.now()}`,
        subjectType: subject.type,
        subjectId: subject.id,
        subjectName: subject.name,
        kind: input.kind,
        body: input.body.trim(),
        followUpDate: input.followUpDate,
        isDone: false,
        authorName: 'Admin',
        createdAt: new Date().toISOString(),
      }
      store().notes.push(note)
      save()
      return ok(note)
    }),
  markDone: (id: string) =>
    guard<AdminNote>(() => {
      const n = store().notes.find((x) => x.id === id)
      if (!n) return fail('Note not found', 404)
      n.isDone = true
      save()
      return ok(n)
    }),
}

// ---------------------------------------------------------------------------
// Project categories

const withCount = (c: { id: string; name: string }): AdminCategory => ({
  ...c,
  projectCount: store().projects.filter((p) => p.project.category === c.name).length,
})
const tidy = (name: string) => name.trim().replace(/\s+/g, ' ')
const nameProblem = (name: string, exceptId?: string): ApiResult<AdminCategory> | null => {
  if (!name) return fail('Category name is required')
  if (name.length > 40) return fail('Category name must be 40 characters or fewer')
  const taken = store().categories.some((c) => c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase())
  return taken ? fail('There is already a category with that name', 409) : null
}

export const sitePages = {
  get: (slug: SitePageSlug) => guard<SitePage>(() => ok(store().pages[slug])),
  save: (slug: SitePageSlug, sections: SitePageSection[]) =>
    guard<SitePage>(() => {
      const tidied = sections.map((s) => ({ title: tidy(s.title), body: s.body.trim() }))
      store().pages[slug] = { slug, sections: tidied, updatedAt: new Date().toISOString() }
      save()
      return ok(store().pages[slug])
    }),
}

export const categories = {
  list: () =>
    guard<AdminCategory[]>(() => ok([...store().categories].sort((a, b) => a.name.localeCompare(b.name)).map(withCount))),
  create: (input: string) =>
    guard<AdminCategory>(() => {
      const name = tidy(input)
      const problem = nameProblem(name)
      if (problem) return problem
      const category = { id: `c${Date.now()}`, name }
      store().categories.push(category)
      save()
      return ok(withCount(category))
    }),
  rename: (id: string, input: string) =>
    guard<AdminCategory>(() => {
      const name = tidy(input)
      const problem = nameProblem(name, id)
      if (problem) return problem
      const category = store().categories.find((c) => c.id === id)
      if (!category) return fail('Category not found', 404)
      for (const p of store().projects) if (p.project.category === category.name) p.project.category = name
      category.name = name
      save()
      return ok(withCount(category))
    }),
}
