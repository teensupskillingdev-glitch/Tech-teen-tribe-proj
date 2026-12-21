import { createContext, useContext } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { MySchoolProfile } from '../api'
import { paths } from '../paths'
import { isAnySchoolPath, isSchoolAreaPath, previousPath } from './historyTrail'

// Shared by the school screens: the signed-in school's area, set up by
// SchoolArea in components/SchoolLayout.tsx.

export type SchoolAreaValue = {
  profile: MySchoolProfile | null
  toEmail: number
  refreshProfile: () => void
  refreshToEmail: () => void
}

export const SchoolAreaContext = createContext<SchoolAreaValue>({
  profile: null,
  toEmail: 0,
  refreshProfile: () => {},
  refreshToEmail: () => {},
})

export const useSchoolArea = () => useContext(SchoolAreaContext)

/** "Makoko Secondary School" → "MS" */
export function initials(name: string | undefined) {
  const words = (name ?? '').split(/\s+/).filter(Boolean)
  return (words[0]?.[0] ?? '') + (words[1]?.[0] ?? '')
}

/**
 * Goes back in history when the previous page is one `canReturnTo` accepts,
 * otherwise to `fallback`. The default accepts signed-in school pages only, so
 * Back inside the school area never leaves it (say, when a pledge link was
 * opened after browsing the alumni pages) and never lands on a page the
 * sign-in guard would bounce from.
 */
export function useGoBack(fallback: string, canReturnTo: (path: string) => boolean = isSchoolAreaPath) {
  const navigate = useNavigate()
  return () => {
    const prev = previousPath()
    if (prev && canReturnTo(prev)) navigate(-1)
    else navigate(fallback)
  }
}

/**
 * Back for the login, register and "Awaiting confirmation" pages: to the
 * alumni page the school came from, else `fallback`; never into the school
 * pages, which after a sign-out would only send it back to the login.
 */
export const useLeaveSchool = (fallback: string) => useGoBack(fallback, (p) => !isAnySchoolPath(p))

/** Where to send a school after it signs in. */
export function useAfterSignIn() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  return from && from.startsWith('/school') ? from : paths.schoolDashboard
}
