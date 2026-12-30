// Every URL in the app, in one place. Screens link with these rather than
// typing paths, so a route can be renamed without hunting for strings.

export const paths = {
  home: '/',
  projects: '/projects',
  /** Explore all projects with a search or category already chosen. */
  projectsSearch: ({ search, category, sort }: { search?: string | null; category?: string | null; sort?: string }) => {
    const q = new URLSearchParams()
    if (search) q.set('search', search)
    if (category) q.set('category', category)
    if (sort && sort !== 'most_urgent') q.set('sort', sort)
    const s = q.toString()
    return s ? `/projects?${s}` : '/projects'
  },
  /** Shared project links, e.g. alumnifund.app/p/makoko-primary */
  project: (slug: string) => `/p/${encodeURIComponent(slug)}`,
  /** `amount` pre-fills the pledge, e.g. "Fund Entire Project". */
  contribute: (slug: string, amount?: number) =>
    `/p/${encodeURIComponent(slug)}/contribute${amount ? `?amount=${amount}` : ''}`,
  share: (slug: string) => `/p/${encodeURIComponent(slug)}/share`,
  /** After a pledge: "Pledge received" (step 4 of 4). */
  contributionConfirmed: (slug: string, reference: string) =>
    `/p/${encodeURIComponent(slug)}/contribute/${encodeURIComponent(reference)}`,
  /** "Share your receipt." */
  receiptShare: (slug: string, reference: string) =>
    `/p/${encodeURIComponent(slug)}/contribute/${encodeURIComponent(reference)}/share`,

  schoolRegister: '/schools/register',
  schoolLogin: '/schools/login',
  /** "Awaiting confirmation" while an admin verifies the school. */
  schoolVerification: '/school/verification',
  schoolDashboard: '/school',
  schoolNewProject: '/school/projects/new',
  schoolProject: (projectId: string) => `/school/projects/${encodeURIComponent(projectId)}`,
  schoolEditProject: (projectId: string) => `/school/projects/${encodeURIComponent(projectId)}/edit`,
  /** "Post Progress Update"; the project can be changed on the page. */
  schoolNewUpdate: (projectId?: string) =>
    projectId ? `/school/updates/new?project=${encodeURIComponent(projectId)}` : '/school/updates/new',
  /** "Alumni Donors" for one project. */
  schoolProjectDonors: (projectId?: string) =>
    projectId ? `/school/project-donors?project=${encodeURIComponent(projectId)}` : '/school/project-donors',
  schoolDonations: '/school/donations',
  schoolDonors: '/school/donors',
  schoolInbox: '/school/inbox',
  schoolPledge: (contributionId: string) => `/school/inbox/${encodeURIComponent(contributionId)}`,
  schoolProfile: '/school/profile',

  trust: '/trust-and-safety',
  about: '/about',
  help: '/help',
  terms: '/terms',
} as const
