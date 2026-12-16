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
  PlatformStats,
  ProjectDetail,
  ProjectUpdate,
  Supporter,
  ProjectCard,
  ProjectCategory,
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
    daysLeft: 18,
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
    daysLeft: 26,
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
    daysLeft: 12,
  },
]

export function searchProjects(filters: ProjectSearchFilters): ProjectSearchResult {
  const search = filters.search?.trim().toLowerCase() ?? ''
  const location = filters.location?.trim().toLowerCase() ?? ''
  const items = projectCards.filter((p) => {
    if (filters.category && p.categoryId !== filters.category) return false
    if (location && !p.location.toLowerCase().includes(location)) return false
    if (!search) return true
    return [p.title, p.headline, p.pitch, p.schoolName, p.location]
      .some((field) => field.toLowerCase().includes(search))
  })
  return { items, total: items.length, page: filters.page ?? 1 }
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
    school: { name: 'Makoko Community Primary', isVerified: true, pupilCount: 240, kind: 'Public primary school' },
    location: 'Makoko, Lagos',
    storyTitle: 'Keep the rain out. Let learning in.',
    story:
      'When it rains in Makoko, lessons stop. A leaking roof has left three classrooms damp, damaged books and forced 240 pupils to share the remaining dry spaces.\n\n' +
      'Together, we can replace the roof, repair ceilings and restore safe classrooms before the next term. Local builders will carry out the work, with the headteacher and alumni committee sharing progress at every milestone.',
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
      { url: '', type: 'video', caption: 'School film', durationSeconds: 84 },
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
        title: 'The roof survey is complete',
        note: 'Our local builder has measured all three classrooms. Timber and roofing quotes are confirmed; work can begin once the funding target is met.',
        status: 'planning',
        media: [{ url: roofSurvey, type: 'image' }],
        publishedAt: '2026-10-22',
        authorName: 'Mrs. Amina Bello',
        authorRole: 'Headteacher',
      },
      {
        id: 'u-makoko-2',
        title: 'Halfway there, together',
        note: 'We crossed ₦2,500,000 today. Thank you to our alumni and neighbours for helping bring safe classrooms closer.',
        status: 'milestone',
        media: [],
        publishedAt: '2026-10-12',
        authorRole: 'Alumni committee',
      },
      {
        id: 'u-makoko-1',
        title: 'Three builders have quoted',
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
    school: { name: 'Ibadan City Secondary', isVerified: true, pupilCount: 600, kind: 'Public secondary school' },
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
      { item: 'Laptops', quantity: 20, cost: 3_000_000 },
      { item: 'Projector & screen', quantity: 1, cost: 400_000 },
      { item: 'Solar backup', quantity: 1, cost: 450_000 },
      { item: 'Desks & wiring', quantity: 1, cost: 150_000 },
    ],
    updates: [
      {
        id: 'u-ibadan-1',
        title: 'The lab room is ready',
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
    school: { name: 'Unity Girls Secondary', isVerified: true, pupilCount: 850, kind: 'Girls’ secondary school' },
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
      { item: 'Books', quantity: 1_200, cost: 1_600_000 },
      { item: 'Reading corners', quantity: 4, cost: 300_000 },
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
    school: { name: 'Greenfield Secondary', isVerified: true },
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
      { item: 'Shelves', quantity: 12, cost: 700_000 },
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
    school: 'Unity College',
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
