// admin/: loginAdmin, fetchCurrentUser, logout and the admin functions from
// the Alumni Fund API reference. Screens import only from here and never read
// Supabase tables. Each function returns mock data until its feature is listed
// in VITE_LIVE_FEATURES (or VITE_USE_MOCKS is not "true").
//
// The admin functions themselves (overview, school verification, project
// moderation, transactions, notes) are added here as their screens are built.
import { supabase } from '../lib/supabase'
import { request, type ApiResult } from './client'
import type { CurrentUser } from './types'

export type * from './types'
export type { ApiError, ApiResult } from './client'

type Feature = 'auth' | 'admin'

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
const live = (import.meta.env.VITE_LIVE_FEATURES ?? '').split(',').map((f: string) => f.trim())
const isLive = (feature: Feature) => !useMocks || live.includes(feature)

// Sign-in

/** Who is signed in and their role. */
export const fetchCurrentUser = (): Promise<ApiResult<CurrentUser>> =>
  isLive('auth')
    ? request<CurrentUser>('GET', '/me')
    : // Nobody can sign in until the login screen exists, so the mock is signed out.
      Promise.resolve({ data: null, error: { message: 'Sign in required', status: 401 } })

/** "Sign out" on Admin Settings: ends the Supabase session in this browser. */
export async function logout(): Promise<ApiResult<null>> {
  sessionOnly.clear()
  if (!supabase) return { data: null, error: null }
  const { error } = await supabase.auth.signOut()
  return error ? { data: null, error: { message: error.message, cause: error } } : { data: null, error: null }
}

/**
 * "Admin sign in": supabase-js signInWithPassword, then fetchCurrentUser()
 * must report role "admin"; any other account is signed straight back out.
 * Without "Keep me signed in" the session ends when the browser closes
 * (see endSessionIfBrowserRestarted).
 */
export async function loginAdmin(
  email: string,
  password: string,
  keepSignedIn = false,
): Promise<ApiResult<{ user: CurrentUser }>> {
  if (!supabase) {
    return { data: null, error: { message: 'Sign-in is not set up yet: add the Supabase keys to .env.local' } }
  }
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
  if (signInError) return { data: null, error: { message: 'Wrong login details', status: 401 } }

  const { data: user, error } = await fetchCurrentUser()
  if (error) {
    await logout()
    return { data: null, error }
  }
  if (user.role !== 'admin') {
    await logout()
    return { data: null, error: { message: 'Wrong login details', status: 403 } }
  }

  if (keepSignedIn) sessionOnly.clear()
  else sessionOnly.mark()
  return { data: { user }, error: null }
}

// "Keep me signed in" unticked: supabase-js always keeps the session in
// localStorage, so remember the choice there plus a marker in sessionStorage,
// which the browser clears when it closes. A missing marker on the next start
// means the browser was restarted, so the session is ended.
const SESSION_ONLY_KEY = 'af-admin-session-only'

const sessionOnly = {
  mark() {
    localStorage.setItem(SESSION_ONLY_KEY, '1')
    sessionStorage.setItem(SESSION_ONLY_KEY, '1')
  },
  clear() {
    localStorage.removeItem(SESSION_ONLY_KEY)
    sessionStorage.removeItem(SESSION_ONLY_KEY)
  },
  browserRestarted() {
    return localStorage.getItem(SESSION_ONLY_KEY) === '1' && sessionStorage.getItem(SESSION_ONLY_KEY) !== '1'
  },
}

/** Call once at startup, before any screen checks the session. */
export async function endSessionIfBrowserRestarted() {
  if (sessionOnly.browserRestarted()) await logout()
}
