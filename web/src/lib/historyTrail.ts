import { paths } from '../paths'

// The browser does not say what the previous history entry is, so Back
// buttons cannot tell whether navigate(-1) lands somewhere sensible. This
// trail remembers the pathname of each entry this tab has shown, by the
// router's history index, so a Back button can check before going back.
// HistoryTrail (components/HistoryTrail.tsx) records it on every navigation.

const KEY = 'af-history-trail'

type Trail = Record<string, string>

function read(): Trail {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Trail
  } catch {
    return {}
  }
}

function write(trail: Trail) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trail))
  } catch {
    // Storage full or blocked: Back buttons fall back to their fixed target.
  }
}

/** The router's index of the current history entry (0 for the first page). */
export const currentIdx = () => (window.history.state as { idx?: number } | null)?.idx ?? 0

export function recordEntry(pathname: string, type: 'PUSH' | 'POP' | 'REPLACE') {
  const idx = currentIdx()
  const trail = read()
  // A push drops every entry after this one, as the browser does.
  if (type === 'PUSH') {
    for (const key of Object.keys(trail)) if (Number(key) > idx) delete trail[key]
  }
  trail[idx] = pathname
  write(trail)
}

/** Pathname of the entry before this one, or null when it is not known. */
export function previousPath(): string | null {
  const idx = currentIdx()
  if (idx <= 0) return null
  return read()[idx - 1] ?? null
}

/** /school and below: pages that need a signed-in school. */
export const isSignedInSchoolPath = (p: string) => p === paths.schoolDashboard || p.startsWith('/school/')

/** Signed-in school pages a Back button may return to (not "Awaiting confirmation"). */
export const isSchoolAreaPath = (p: string) => isSignedInSchoolPath(p) && p !== paths.schoolVerification

/** Any school page, signed in or not: /school… and /schools/login, /schools/register. */
export const isAnySchoolPath = (p: string) => p.startsWith('/school')
