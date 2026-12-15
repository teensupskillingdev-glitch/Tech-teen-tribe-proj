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

export type ProjectSearchFilters = {
  search?: string
  location?: string
  category?: string
  page?: number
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

export type CurrentUser = {
  id: string
  email: string
  username: string | null
  role: 'school' | 'admin'
  schoolId: string | null
}
