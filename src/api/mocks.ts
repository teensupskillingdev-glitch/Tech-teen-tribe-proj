// Fake data shaped like the real responses, taken from the Figma screens.
// Delete this file once VITE_USE_MOCKS=false.
import schoolPhoto1 from '../assets/figma/school-photo-1.png'
import schoolPhoto2 from '../assets/figma/school-photo-2.png'
import schoolPhoto3 from '../assets/figma/school-photo-3.png'
import borehole from '../assets/figma/borehole.png'
import type {
  PlatformStats,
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
