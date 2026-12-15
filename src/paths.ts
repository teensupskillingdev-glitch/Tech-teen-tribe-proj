// Every URL in the app, in one place. Screens link with these rather than
// typing paths, so a route can be renamed without hunting for strings.

export const paths = {
  home: '/',
  projects: '/projects',
  /** Shared project links, e.g. alumnifund.app/p/makoko-primary */
  project: (slug: string) => `/p/${encodeURIComponent(slug)}`,
  contribute: (slug: string) => `/p/${encodeURIComponent(slug)}/contribute`,

  schoolRegister: '/schools/register',
  schoolLogin: '/schools/login',
  schoolDashboard: '/school',

  adminLogin: '/admin/login',
  adminOverview: '/admin',

  trust: '/trust-and-safety',
  about: '/about',
  help: '/help',
} as const
