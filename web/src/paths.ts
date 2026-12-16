// Every URL in the app, in one place. Screens link with these rather than
// typing paths, so a route can be renamed without hunting for strings.

export const paths = {
  home: '/',
  projects: '/projects',
  /** Shared project links, e.g. alumnifund.app/p/makoko-primary */
  project: (slug: string) => `/p/${encodeURIComponent(slug)}`,
  /** `amount` pre-fills the pledge, e.g. "Fund Entire Project". */
  contribute: (slug: string, amount?: number) =>
    `/p/${encodeURIComponent(slug)}/contribute${amount ? `?amount=${amount}` : ''}`,
  share: (slug: string) => `/p/${encodeURIComponent(slug)}/share`,

  schoolRegister: '/schools/register',
  schoolLogin: '/schools/login',
  schoolDashboard: '/school',

  trust: '/trust-and-safety',
  about: '/about',
  help: '/help',
} as const
