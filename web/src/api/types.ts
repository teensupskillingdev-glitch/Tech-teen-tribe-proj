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

// Project details (fetchProjectById / fetchProjectBySlug)

export type ProjectMedia = {
  url: string
  type: 'image' | 'video'
  caption?: string
  /** Videos only, for the "School film · 1:24" label. */
  durationSeconds?: number
}

export type ProjectSchool = {
  id?: string
  name: string
  // In the design, not yet in the reference:
  isVerified?: boolean
  pupilCount?: number
  /** e.g. "Public primary school" */
  kind?: string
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
  /** Line total in naira. */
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
