// Every URL in the admin app. It runs on its own address (for example
// admin.alumnifund.app), so its paths start at the root.

export const paths = {
  login: '/login',
  overview: '/',
  schools: '/schools',
  school: (schoolId: string) => `/schools/${encodeURIComponent(schoolId)}`,
  projects: '/projects',
  project: (projectId: string) => `/projects/${encodeURIComponent(projectId)}`,
  transactions: '/transactions',
  transaction: (contributionId: string) => `/transactions/${encodeURIComponent(contributionId)}`,
  notes: '/notes',
  newNote: '/notes/new',
  settings: '/settings',
  categories: '/settings/categories',
  help: '/settings/help',
  terms: '/settings/terms',
} as const
