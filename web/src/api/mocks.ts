// Fake data shaped like the real responses, taken from the Figma screens.
// Delete this file once VITE_USE_MOCKS=false.
import schoolPhoto1 from '../assets/figma/school-photo-1.png'
import schoolPhoto2 from '../assets/figma/school-photo-2.png'
import schoolPhoto3 from '../assets/figma/school-photo-3.png'
import borehole from '../assets/figma/borehole.png'
import classroomReading from '../assets/figma/classroom-reading.jpg'
import classroomEmpty from '../assets/figma/classroom-empty.jpg'
import classroomRepairs from '../assets/figma/classroom-repairs.jpg'
import classroomPupils from '../assets/figma/classroom-pupils.jpg'
import roofSurvey from '../assets/figma/roof-survey.jpg'
import type {
  BudgetItem,
  ContributionReceipt,
  ContributionSummary,
  CreatedContribution,
  GraduationSet,
  NewContribution,
  PlatformStats,
  ProjectDetail,
  ProjectUpdate,
  Supporter,
  ProjectCard,
  ProjectCategory,
  SitePage,
  SitePageSlug,
  ProjectSearchFilters,
  ProjectSearchResult,
  RecentDonation,
  UrgentProject,
} from './types'

export const platformStats: PlatformStats = {
  totalRaised: 248_600_000,
  schoolsHelped: 1_200,
  projectCount: 3_500,
}

const urgentProjectList: UrgentProject[] = [
  {
    id: 'p-library-greenfield',
    slug: 'greenfield-library-renovation',
    title: 'Library Renovation',
    schoolName: 'Greenfield Secondary',
    location: 'Lagos',
    coverImageUrl: schoolPhoto1,
    daysLeft: 5,
    percentFunded: 60,
  },
  {
    id: 'p-borehole-unity',
    slug: 'unity-college-borehole',
    title: 'Borehole for boarding house',
    schoolName: 'Unity College',
    location: 'Abuja',
    coverImageUrl: borehole,
    daysLeft: 3,
    percentFunded: 35,
  },
]

export const urgentProjects = (limit: number) =>
  [...urgentProjectList].sort((a, b) => a.daysLeft - b.daysLeft).slice(0, limit)

export const sitePages: Record<SitePageSlug, SitePage> = {
  help: {
    slug: 'help',
    sections: [
      { title: 'Do I pay on this site?', body: 'No. You pledge here, then the school contacts you about payment.' },
      { title: 'Can I give without showing my name?', body: 'Yes. Choose **anonymous** when you pledge.' },
    ],
    updatedAt: '2026-12-30T09:00:00Z',
  },
  terms: {
    slug: 'terms',
    sections: [{ title: 'What we keep', body: 'When you pledge we keep:\n\n- your name\n- your email address' }],
    updatedAt: '2026-12-30T09:00:00Z',
  },
}

export const categories: ProjectCategory[] = [
  { id: 'infrastructure', name: 'Infrastructure' },
  { id: 'technology', name: 'Technology' },
  { id: 'scholarships', name: 'Scholarships' },
  { id: 'sports', name: 'Sports' },
  { id: 'library-labs', name: 'Library/Labs' },
]

const projectCards: ProjectCard[] = [
  {
    id: 'p-roof-makoko',
    slug: 'makoko-primary',
    title: 'Classroom roof repair',
    headline: 'A dry classroom. A brighter future.',
    pitch: 'Help 240 children learn safely with a new roof and repaired classrooms.',
    schoolName: 'Makoko Community Primary',
    location: 'Lagos, Nigeria',
    coverImageUrl: schoolPhoto2,
    categoryId: 'infrastructure',
    categoryName: 'Infrastructure',
    priority: 'urgent',
    isSchoolVerified: true,
    totalRaised: 3_250_000,
    targetAmount: 5_000_000,
    percentFunded: 65,
    daysLeft: 26,
  },
  {
    id: 'p-lab-ibadan',
    slug: 'ibadan-city-digital-lab',
    title: 'Digital learning lab',
    headline: 'Open a world of possibility.',
    pitch: 'Equip a digital learning lab with 20 laptops for 600 curious minds.',
    schoolName: 'Ibadan City Secondary',
    location: 'Ibadan, Oyo',
    coverImageUrl: schoolPhoto3,
    categoryId: 'technology',
    categoryName: 'Technology',
    priority: 'high_impact',
    isSchoolVerified: true,
    totalRaised: 2_400_000,
    targetAmount: 4_000_000,
    percentFunded: 60,
    daysLeft: 12,
  },
  {
    id: 'p-books-unity-girls',
    slug: 'unity-girls-library',
    title: 'Library books',
    headline: 'More books. Bigger dreams.',
    pitch: 'Bring 1,200 books and welcoming reading spaces to the school library.',
    schoolName: 'Unity Girls Secondary',
    location: 'Enugu, Nigeria',
    coverImageUrl: schoolPhoto1,
    categoryId: 'library-labs',
    categoryName: 'Library/Labs',
    priority: null,
    isSchoolVerified: true,
    totalRaised: 1_500_000,
    targetAmount: 2_000_000,
    percentFunded: 75,
    daysLeft: 18,
  },
]

const DEFAULT_PAGE_SIZE = 12

export function searchProjects(filters: ProjectSearchFilters): ProjectSearchResult {
  const search = filters.search?.trim().toLowerCase() ?? ''
  const location = filters.location?.trim().toLowerCase() ?? ''
  const items = projectCards.filter((p) => {
    if (filters.category && p.categoryName !== filters.category) return false
    if (location && !p.location.toLowerCase().includes(location)) return false
    if (!search) return true
    return [p.title, p.headline, p.pitch, p.schoolName, p.location]
      .some((field) => field.toLowerCase().includes(search))
  })
  const sort = filters.sort ?? 'most_urgent'
  items.sort((a, b) =>
    sort === 'most_funded'
      ? b.percentFunded - a.percentFunded
      : sort === 'least_funded'
        ? a.percentFunded - b.percentFunded
        : a.daysLeft - b.daysLeft,
  )
  const page = filters.page ?? 1
  const size = filters.pageSize ?? DEFAULT_PAGE_SIZE
  return { items: items.slice((page - 1) * size, page * size), total: items.length, page }
}

const recentDonationList: RecentDonation[] = [
  { displayName: 'Chinedu Eze', schoolName: 'Makoko Community Primary', amount: 250_000, dedication: 'In memory of Mr John' },
  { displayName: 'Anonymous alumnus', schoolName: 'Kings College', amount: 100_000, dedication: 'I love you all' },
  { displayName: 'Tola Bakare', schoolName: 'Queens College', amount: 50_000, dedication: 'May the girls enjoy their studies' },
]

export const recentDonations = (limit: number) => recentDonationList.slice(0, limit)

// Project details. Days left and "2 days ago" are counted from today so the
// mocks match the cards on Home whenever they are opened.

const DAY = 86_400_000
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString()

type ProjectExtras = {
  budget: BudgetItem[]
  updates: ProjectUpdate[]
  supporters: Supporter[]
}

const projectDetailList: (ProjectDetail & ProjectExtras)[] = [
  {
    id: 'p-roof-makoko',
    slug: 'makoko-primary',
    title: 'Classroom roof repair',
    headline: 'A dry classroom. A brighter future.',
    categoryName: 'Infrastructure',
    priority: 'urgent',
    school: { id: 's-makoko', name: 'Makoko Community Primary', isVerified: true, pupilCount: 240, kind: 'Public primary school' },
    location: 'Makoko, Lagos',
    storyTitle: 'Keep the rain out. Let learning in.',
    story:
      'When it rains in Makoko, lessons stop. A leaking roof has left three classrooms damp, damaged books and forced 240 pupils to share the remaining dry spaces.\n\n' +
      'Together, we can **replace the roof, repair ceilings and restore safe classrooms** before the next term:\n\n' +
      '- New roof sheets and timber over all three classrooms\n- Ceilings and walls repaired and repainted\n- Gutters so rain drains away from the building\n\n' +
      'Local builders will carry out the work, with the headteacher and alumni committee sharing progress at every milestone. *Read the [builders’ survey](https://example.com/roof-survey) for the full plan.*',
    tagline: 'A school built by its community, for its community.',
    impact: [
      { value: '240', label: 'pupils supported' },
      { value: '3', label: 'classrooms restored' },
      { value: '6 weeks', label: 'planned works' },
    ],
    media: [
      { url: classroomReading, type: 'image' },
      { url: classroomEmpty, type: 'image' },
      { url: classroomRepairs, type: 'image' },
      { url: classroomPupils, type: 'image' },
    ],
    targetAmount: 5_000_000,
    totalRaised: 3_250_000,
    donorCount: 128,
    endDate: daysFromNow(18),
    status: 'active',
    launchedAt: '2026-10-05',
    budgetReviewedAt: '2026-10-05',
    budgetDocument: { url: '', sizeBytes: 240 * 1024 },
    budget: [
      { item: 'Roof sheets & timber', quantity: 1, cost: 2_800_000 },
      { item: 'Ceilings & classroom repairs', quantity: 1, cost: 1_200_000 },
      { item: 'Labour & installation', quantity: 1, cost: 750_000 },
      { item: 'Transport & contingency', quantity: 1, cost: 250_000 },
    ],
    updates: [
      {
        id: 'u-makoko-3',
        title: 'Classroom roof repair',
        note: 'Our local builder has measured all three classrooms. Timber and roofing quotes are confirmed; work can begin once the funding target is met.',
        status: 'planning',
        media: [{ url: roofSurvey, type: 'image' }],
        publishedAt: '2026-10-22',
        authorName: 'Mrs. Amina Bello',
        authorRole: 'Headteacher',
      },
      {
        id: 'u-makoko-2',
        title: 'Classroom roof repair',
        note: 'We crossed ₦2,500,000 today. Thank you to our alumni and neighbours for helping bring safe classrooms closer.',
        status: 'milestone',
        media: [],
        publishedAt: '2026-10-12',
        authorRole: 'Alumni committee',
      },
      {
        id: 'u-makoko-1',
        title: 'Classroom roof repair',
        note: 'The alumni committee visited with three local builders. We will share the chosen quote with the budget.',
        status: 'planning',
        media: [],
        publishedAt: '2026-10-08',
        authorRole: 'Alumni committee',
      },
    ],
    supporters: [
      { displayName: 'Chinedu Eze', affiliation: 'Class of 2008', amount: 250_000, createdAt: daysFromNow(-2) },
      { displayName: 'Tomi Okafor', affiliation: 'Alumni · Class of 2008', amount: 100_000, createdAt: daysFromNow(-3) },
      { displayName: 'Funmi Adeyemi', affiliation: 'Class of 2015', amount: 50_000, createdAt: daysFromNow(-6) },
      { displayName: 'Anonymous Supporter', affiliation: null, amount: 100_000, createdAt: daysFromNow(-7) },
      { displayName: 'Tola Bakare', affiliation: 'Class of 2011', amount: 75_000, createdAt: daysFromNow(-14) },
      { displayName: 'Aisha Adeyemi', affiliation: 'Community supporter', amount: 50_000, createdAt: daysFromNow(-16) },
    ],
  },
  {
    id: 'p-lab-ibadan',
    slug: 'ibadan-city-digital-lab',
    title: 'Digital learning lab',
    headline: 'Open a world of possibility.',
    categoryName: 'Technology',
    priority: 'high_impact',
    school: { id: 's-ibadan', name: 'Ibadan City Secondary', isVerified: true, pupilCount: 600, kind: 'Public secondary school' },
    location: 'Ibadan, Oyo',
    storyTitle: 'Twenty laptops. Six hundred futures.',
    story:
      'Ibadan City Secondary has one shared computer for 600 students. Most leave school without ever having typed an essay or written a line of code.\n\n' +
      'This project equips a classroom as a digital lab with 20 laptops, a projector and solar backup, so every class gets two lab lessons a week. Alumni in tech will run a weekend coding club once the lab opens.',
    tagline: 'Where the next generation of builders gets started.',
    impact: [
      { value: '600', label: 'students reached' },
      { value: '20', label: 'laptops' },
      { value: '2', label: 'lab lessons a week' },
    ],
    media: [
      { url: schoolPhoto3, type: 'image' },
      { url: classroomPupils, type: 'image' },
      { url: classroomEmpty, type: 'image' },
    ],
    targetAmount: 4_000_000,
    totalRaised: 2_400_000,
    donorCount: 64,
    endDate: daysFromNow(26),
    status: 'active',
    launchedAt: '2026-11-02',
    budgetReviewedAt: '2026-11-01',
    budget: [
      { item: 'Laptops', quantity: 20, cost: 150_000 },
      { item: 'Projector & screen', quantity: 1, cost: 400_000 },
      { item: 'Solar backup', quantity: 1, cost: 450_000 },
      { item: 'Desks & wiring', quantity: 1, cost: 150_000 },
    ],
    updates: [
      {
        id: 'u-ibadan-1',
        title: 'Digital learning lab',
        note: 'We cleared and repainted the old store room next to the library. It has space for 20 desks and good light.',
        status: 'planning',
        media: [],
        publishedAt: '2026-11-20',
        authorName: 'Mr. Kunle Adebayo',
        authorRole: 'Principal',
      },
    ],
    supporters: [
      { displayName: 'Bola Ige', affiliation: 'Class of 2001', amount: 500_000, createdAt: daysFromNow(-1) },
      { displayName: 'Anonymous Supporter', affiliation: null, amount: 200_000, createdAt: daysFromNow(-4) },
      { displayName: 'Ngozi Obi', affiliation: 'Class of 2012', amount: 50_000, createdAt: daysFromNow(-9) },
    ],
  },
  {
    id: 'p-books-unity-girls',
    slug: 'unity-girls-library',
    title: 'Library books',
    headline: 'More books. Bigger dreams.',
    categoryName: 'Library/Labs',
    priority: null,
    school: { id: 's-unity-girls', name: 'Unity Girls Secondary', isVerified: true, pupilCount: 850, kind: 'Girls’ secondary school' },
    location: 'Enugu, Nigeria',
    story:
      'The library at Unity Girls has empty shelves and textbooks from 2009. Students queue to share the few novels left.\n\n' +
      'We will buy 1,200 new books chosen by the teachers and the reading club, and add reading corners with mats and lamps.',
    media: [schoolPhoto1, classroomReading],
    targetAmount: 2_000_000,
    totalRaised: 1_500_000,
    donorCount: 41,
    endDate: daysFromNow(12),
    status: 'active',
    budget: [
      { item: 'Books', quantity: 800, cost: 2_000 },
      { item: 'Reading corners', quantity: 4, cost: 75_000 },
      { item: 'Delivery', quantity: 1, cost: 100_000 },
    ],
    updates: [],
    supporters: [
      { displayName: 'Adaeze Nwosu', affiliation: 'Class of 2005', amount: 150_000, createdAt: daysFromNow(-2) },
      { displayName: 'Anonymous Supporter', affiliation: null, amount: 20_000, createdAt: daysFromNow(-5) },
    ],
  },
  {
    id: 'p-library-greenfield',
    slug: 'greenfield-library-renovation',
    title: 'Library Renovation',
    categoryName: 'Library/Labs',
    priority: 'urgent',
    school: { id: 's-greenfield', name: 'Greenfield Secondary', isVerified: true },
    location: 'Lagos',
    story:
      'The Greenfield library ceiling collapsed during the last rainy season and the room has been closed since.\n\n' +
      'This project repairs the ceiling, rewires the lights and replaces the shelves so the library can reopen before exams.',
    media: [{ url: schoolPhoto1, type: 'image' }, { url: classroomRepairs, type: 'image' }],
    targetAmount: 3_000_000,
    totalRaised: 1_800_000,
    donorCount: 52,
    endDate: daysFromNow(5),
    status: 'active',
    budget: [
      { item: 'Ceiling repair', quantity: 1, cost: 1_700_000 },
      { item: 'Wiring & lights', quantity: 1, cost: 600_000 },
      { item: 'Shelves', quantity: 10, cost: 70_000 },
    ],
    updates: [],
    supporters: [],
  },
  {
    id: 'p-borehole-unity',
    slug: 'unity-college-borehole',
    title: 'Borehole for boarding house',
    categoryName: 'Infrastructure',
    priority: 'urgent',
    school: { id: 's-unity-college', name: 'Unity College' },
    location: 'Abuja',
    story:
      'Boarders at Unity College walk 2 km to fetch water before lessons. A borehole on site would give 400 students clean water every day.',
    media: [borehole],
    targetAmount: 2_500_000,
    totalRaised: 875_000,
    donorCount: 19,
    endDate: daysFromNow(3),
    status: 'active',
    budget: [
      { item: 'Drilling', quantity: 1, cost: 1_600_000 },
      { item: 'Pump & tank', quantity: 1, cost: 700_000 },
      { item: 'Plumbing', quantity: 1, cost: 200_000 },
    ],
    updates: [],
    supporters: [
      { displayName: 'Musa Danjuma', affiliation: 'Class of 1998', amount: 300_000, createdAt: daysFromNow(-1) },
    ],
  },
]

const extraKeys = new Set(['budget', 'updates', 'supporters'])
/** The project response without the data that comes from other endpoints. */
const strip = (p: ProjectDetail & ProjectExtras) =>
  Object.fromEntries(Object.entries(p).filter(([key]) => !extraKeys.has(key))) as ProjectDetail

const byId = (id: string) => projectDetailList.find((p) => p.id === id)

export const projectBySlug = (slug: string) => {
  const p = projectDetailList.find((d) => d.slug === slug)
  return p && strip(p)
}
export const projectById = (id: string) => {
  const p = byId(id)
  return p && strip(p)
}
export const budgetItems = (id: string) => byId(id)?.budget
export const projectUpdates = (id: string) => byId(id)?.updates
export const supporters = (id: string) => byId(id)?.supporters

// Contribute

export const contributionSummary = (projectId: string): ContributionSummary | undefined => {
  const p = byId(projectId)
  if (!p) return undefined
  const school = typeof p.school === 'string' ? { name: p.school } : p.school
  return {
    title: p.headline ?? p.title,
    schoolName: school.name,
    isSchoolVerified: !!school.isVerified,
    percentFunded: Math.round((p.totalRaised / p.targetAmount) * 100),
    amountRemaining: Math.max(0, p.targetAmount - p.totalRaised),
    minimumAmount: 1_000,
  }
}

/**
 * One set per year in the school's timeframe, newest first: "’24 Set" …
 * "’90 Set". Mock schools without one use 1990 to 2024.
 */
export const graduationSets = (
  schoolId: string,
  years: { from: number; to: number } | null = { from: 1990, to: 2024 },
): GraduationSet[] =>
  years
    ? Array.from({ length: years.to - years.from + 1 }, (_, i) => {
        const year = years.to - i
        return { id: `${schoolId}-${year}`, label: `’${String(year).slice(2)} Set` }
      })
    : []

// Pledges made in this tab, kept in sessionStorage so the confirmation and
// share-receipt pages survive a refresh.
const RECEIPTS_KEY = 'af-mock-receipts'
const sampleReceipt: ContributionReceipt = {
  reference: 'T123D3RY8IFN2',
  amount: 25_000,
  visibleAs: 'Anonymous Supporter',
  projectTitle: 'A dry classroom. A brighter future.',
  schoolName: 'Makoko Community Primary',
  status: 'pledged',
  createdAt: '2026-12-17T09:00:00.000Z',
}

function storedReceipts(): Record<string, ContributionReceipt> {
  try {
    return JSON.parse(sessionStorage.getItem(RECEIPTS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export const contributionReceipt = (reference: string): ContributionReceipt | undefined =>
  reference === sampleReceipt.reference ? sampleReceipt : storedReceipts()[reference]

const newReference = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return 'T' + Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export function createContribution(details: NewContribution): CreatedContribution {
  const p = byId(details.projectId)
  const school = p && (typeof p.school === 'string' ? { name: p.school } : p.school)
  const reference = newReference()
  const receipt: ContributionReceipt = {
    reference,
    amount: details.amount,
    // The giver's name only, as decided.
    visibleAs: details.visibility === 'anonymous' ? 'Anonymous Supporter' : details.fullName ?? '',
    projectTitle: p ? (p.headline ?? p.title) : 'Project',
    schoolName: school?.name ?? '',
    status: 'pledged',
    createdAt: new Date().toISOString(),
  }
  sessionStorage.setItem(RECEIPTS_KEY, JSON.stringify({ ...storedReceipts(), [reference]: receipt }))
  return { contributionId: `mock-${reference}`, reference, receipt }
}

/** A one-page A4 PDF so "Save" downloads a real file while on mocks. */
export function receiptPdf(r: ContributionReceipt): Blob {
  // Brand colours (index.css) as PDF rgb operands.
  const hex = (h: string) =>
    [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ')
  const C = {
    blue: hex('#1a73b8'),
    sky: hex('#1a8cd0'),
    green: hex('#3fa745'),
    greenText: hex('#2e7d3a'),
    greenTint: hex('#e6f4e7'),
    ink: hex('#0f1b2d'),
    muted: hex('#5c6873'),
    tint: hex('#eaf4fb'),
    line: hex('#d5e6f2'),
    headerSub: hex('#d5e6f2'),
    white: '1 1 1',
  }
  const W = 595
  const H = 842
  const M = 56 // side margin

  // WinAnsi text: keep Latin-1, map common typographic marks, drop the rest.
  const winAnsi: Record<string, number> = { '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97, '•': 0x95 }
  const esc = (t: string) =>
    Array.from(t)
      .map((ch) => {
        if (ch === '\\' || ch === '(' || ch === ')') return `\\${ch}`
        const code = winAnsi[ch] ?? ch.charCodeAt(0)
        if (code >= 0x20 && code <= 0x7e) return ch
        if (code >= 0x80 && code <= 0xff) return `\\${code.toString(8)}`
        return ''
      })
      .join('')

  const out: string[] = []
  const text = (x: number, y: number, size: number, bold: boolean, color: string, s: string) =>
    out.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (${esc(s)}) Tj ET`)
  const rect = (x: number, y: number, w: number, h: number, color: string) =>
    out.push(`${color} rg ${x} ${y} ${w} ${h} re f`)
  const hline = (x1: number, x2: number, y: number, color: string, width = 0.75) =>
    out.push(`${color} RG ${width} w ${x1} ${y} m ${x2} ${y} l S`)
  const roundRect = (x: number, y: number, w: number, h: number, rad: number) => {
    const k = rad * 0.5523
    const f = (n: number) => n.toFixed(2)
    return [
      `${f(x + rad)} ${f(y)} m`,
      `${f(x + w - rad)} ${f(y)} l`,
      `${f(x + w - rad + k)} ${f(y)} ${f(x + w)} ${f(y + rad - k)} ${f(x + w)} ${f(y + rad)} c`,
      `${f(x + w)} ${f(y + h - rad)} l`,
      `${f(x + w)} ${f(y + h - rad + k)} ${f(x + w - rad + k)} ${f(y + h)} ${f(x + w - rad)} ${f(y + h)} c`,
      `${f(x + rad)} ${f(y + h)} l`,
      `${f(x + rad - k)} ${f(y + h)} ${f(x)} ${f(y + h - rad + k)} ${f(x)} ${f(y + h - rad)} c`,
      `${f(x)} ${f(y + rad)} l`,
      `${f(x)} ${f(y + rad - k)} ${f(x + rad - k)} ${f(y)} ${f(x + rad)} ${f(y)} c`,
      'h',
    ].join(' ')
  }
  const fillRoundRect = (x: number, y: number, w: number, h: number, rad: number, color: string) =>
    out.push(`${color} rg ${roundRect(x, y, w, h, rad)} f`)

  /** The LogoPattern tiles (3x3 grid rotated 45°), centred at cx,cy. */
  const logoPattern = (cx: number, cy: number, size: number, alphaState: string, mono?: string) => {
    const gap = size * 0.075
    const cell = (size - 2 * gap) / 3
    const rad = size * 0.067
    // [col, row, colSpan, rowSpan, colour], rows counted from the top
    const tiles: [number, number, number, number, string][] = [
      [0, 0, 2, 1, C.sky],
      [2, 0, 1, 2, C.green],
      [0, 1, 1, 2, C.green],
      [1, 1, 1, 1, C.green],
      [1, 2, 2, 1, C.sky],
    ]
    const cos = Math.SQRT1_2.toFixed(5)
    out.push(`q /${alphaState} gs ${cos} ${cos} -${cos} ${cos} ${cx} ${cy} cm`)
    for (const [col, row, cs, rs, color] of tiles) {
      const w = cs * cell + (cs - 1) * gap
      const h = rs * cell + (rs - 1) * gap
      const x = -size / 2 + col * (cell + gap)
      const top = size / 2 - row * (cell + gap)
      out.push(`${mono ?? color} rg ${roundRect(x, top - h, w, h, rad)} f`)
    }
    out.push('Q')
  }

  /** Greedy word wrap using an average Helvetica glyph width. */
  const wrap = (s: string, size: number, maxWidth: number) => {
    const perLine = Math.max(10, Math.floor(maxWidth / (size * 0.52)))
    const lines: string[] = []
    let current = ''
    for (const word of s.split(/\s+/)) {
      const next = current ? `${current} ${word}` : word
      if (next.length > perLine && current) {
        lines.push(current)
        current = word
      } else current = next
    }
    if (current) lines.push(current)
    return lines.length ? lines : ['']
  }

  const date = new Date(r.createdAt)
  const longDate = isNaN(date.getTime())
    ? r.createdAt.slice(0, 10)
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const status = (r.status || 'pledged').toUpperCase()

  // Watermark first, so everything else sits on top of it.
  logoPattern(W / 2, 360, 340, 'Wm')

  // Header band with a white tile pattern bleeding off the right edge.
  rect(0, H - 130, W, 130, C.blue)
  out.push(`q 0 ${H - 130} ${W} 130 re W n`)
  logoPattern(W - 40, H - 65, 170, 'Hd', C.white)
  out.push('Q')
  text(M, H - 62, 26, true, C.white, 'Alumni Fund')
  text(M, H - 86, 12, false, C.headerSub, 'Pledge receipt')

  // Amount
  let y = H - 190
  text(M, y, 10, true, C.muted, 'AMOUNT PLEDGED')
  y -= 40
  text(M, y, 34, true, C.ink, `NGN ${r.amount.toLocaleString('en')}`)
  // Status pill
  const pillW = status.length * 7.2 + 24
  fillRoundRect(W - M - pillW, y + 4, pillW, 22, 11, C.greenTint)
  text(W - M - pillW + 12, y + 11.5, 10, true, C.greenText, status)

  y -= 30
  hline(M, W - M, y, C.line, 1)

  // Details
  const valueX = 200
  const rows: [string, string][] = [
    ['Reference', r.reference],
    ['Project', r.projectTitle],
    ['School', r.schoolName],
    ['Visible as', r.visibleAs],
    ['Date', longDate],
  ]
  y -= 30
  rows.forEach(([label, value], i) => {
    const lines = wrap(value, 12, W - M - valueX)
    text(M, y, 10, true, C.muted, label.toUpperCase())
    lines.forEach((l, j) => text(valueX, y - j * 16, 12, i === 0, C.ink, l))
    y -= (lines.length - 1) * 16
    if (i < rows.length - 1) hline(M, W - M, y - 14, C.line)
    y -= 36
  })

  // Thank-you panel
  y -= 10
  // The giver's copy, per the API reference: the school emails them through
  // Alumni Fund, and an anonymous giver's name isn't shared.
  const school = r.schoolName || 'The school'
  const anonymous = r.visibleAs.trim().toLowerCase().startsWith('anonymous')
  const thanks = wrap(
    `Thank you for supporting ${r.schoolName || 'this school'}. ${school} will email you through Alumni Fund with how to complete your pledge.` +
      (anonymous ? ' Your name was not shared with the school.' : ''),
    11,
    W - 2 * M - 40,
  )
  const panelH = 34 + thanks.length * 15
  fillRoundRect(M, y - panelH, W - 2 * M, panelH, 10, C.tint)
  rect(M, y - panelH + 10, 3, panelH - 20, C.blue)
  text(M + 20, y - 22, 12, true, C.blue, 'Thank you')
  thanks.forEach((l, j) => text(M + 20, y - 40 - j * 15, 11, false, C.ink, l))

  // Footer
  hline(M, W - M, 78, C.line)
  text(M, 58, 9, false, C.muted, `Keep this receipt for your records. Quote reference ${r.reference} in any enquiry.`)
  text(M, 44, 9, false, C.muted, 'Sample receipt generated from mock data.')

  const content = out.join('\n')
  const font = (base: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> /ExtGState << /Wm << /ca 0.07 >> /Hd << /ca 0.16 >> >> >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    font('Helvetica'),
    font('Helvetica-Bold'),
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = objects.map((body, i) => {
    const at = pdf.length
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
    return at
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return new Blob([pdf], { type: 'application/pdf' })
}
