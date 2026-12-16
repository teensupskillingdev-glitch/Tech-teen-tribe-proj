// web/: the public, contribution, auth and school functions from the Alumni
// Fund API reference (the admin functions live in admin/). Screens import only
// from here and never read Supabase tables. Each function returns mock data
// until its feature is listed in VITE_LIVE_FEATURES (or VITE_USE_MOCKS is not
// "true"), so no screen changes when a feature goes live.
import { supabase } from '../lib/supabase'
import { request, toQuery, type ApiResult } from './client'
import * as mocks from './mocks'
import type {
  BudgetItem,
  CurrentUser,
  PlatformStats,
  ProjectDetail,
  ProjectUpdate,
  Supporter,
  ProjectCategory,
  ProjectSearchFilters,
  ProjectSearchResult,
  RecentDonation,
  UrgentProject,
} from './types'

export type * from './types'
export type { ApiError, ApiResult } from './client'

type Feature = 'public' | 'contributions' | 'auth' | 'schools'

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
const live = (import.meta.env.VITE_LIVE_FEATURES ?? '').split(',').map((f: string) => f.trim())
const isLive = (feature: Feature) => !useMocks || live.includes(feature)
const mock = <T>(data: T) =>
  new Promise<ApiResult<T>>((resolve) => setTimeout(() => resolve({ data, error: null }), 300))

// Sign-in

/** Who is signed in and their role; drives routing after login. */
export const fetchCurrentUser = (): Promise<ApiResult<CurrentUser>> =>
  isLive('auth')
    ? request<CurrentUser>('GET', '/me')
    : // Nobody can sign in until the login screens exist, so the mock is signed out.
      Promise.resolve({ data: null, error: { message: 'Sign in required', status: 401 } })

/** "Sign out": ends the Supabase session in this browser (no Express route). */
export async function logout(): Promise<ApiResult<null>> {
  if (!supabase) return { data: null, error: null }
  const { error } = await supabase.auth.signOut()
  return error ? { data: null, error: { message: error.message, cause: error } } : { data: null, error: null }
}

// Home and Discover (public)

export const fetchPlatformStats = () =>
  isLive('public')
    ? request<PlatformStats>('GET', '/public/stats')
    : mock(mocks.platformStats)

export const fetchUrgentProjects = (limit = 6) =>
  isLive('public')
    ? request<UrgentProject[]>('GET', `/public/projects/urgent${toQuery({ limit })}`)
    : mock(mocks.urgentProjects(limit))

export const searchProjects = (filters: ProjectSearchFilters = {}) =>
  isLive('public')
    ? request<ProjectSearchResult>(
        'GET',
        `/public/projects${toQuery({
          search: filters.search,
          location: filters.location,
          category: filters.category,
          page: filters.page,
        })}`,
      )
    : mock(mocks.searchProjects(filters))

export const fetchRecentPublicDonations = (limit = 3) =>
  isLive('public')
    ? request<RecentDonation[]>('GET', `/public/contributions/recent${toQuery({ limit })}`)
    : mock(mocks.recentDonations(limit))

export const fetchProjectCategories = () =>
  isLive('public')
    ? request<ProjectCategory[]>('GET', '/public/categories')
    : mock(mocks.categories)

// Project details (public)

const notFound = <T>(): Promise<ApiResult<T>> =>
  new Promise((resolve) =>
    setTimeout(() => resolve({ data: null, error: { message: 'Project not found', status: 404 } }), 300),
  )
const mockOr404 = <T>(data: T | undefined) => (data === undefined ? notFound<T>() : mock(data))

export const fetchProjectById = (projectId: string) =>
  isLive('public')
    ? request<ProjectDetail>('GET', `/public/projects/${encodeURIComponent(projectId)}`)
    : mockOr404(mocks.projectById(projectId))

/** Shared links (/p/:slug) open the project by slug. */
export const fetchProjectBySlug = (slug: string) =>
  isLive('public')
    ? request<ProjectDetail>('GET', `/public/projects/slug/${encodeURIComponent(slug)}`)
    : mockOr404(mocks.projectBySlug(slug))

export const fetchProjectBudgetItems = (projectId: string) =>
  isLive('public')
    ? request<BudgetItem[]>('GET', `/public/projects/${encodeURIComponent(projectId)}/budget-items`)
    : mockOr404(mocks.budgetItems(projectId))

export const fetchProjectUpdates = (projectId: string) =>
  isLive('public')
    ? request<ProjectUpdate[]>('GET', `/public/projects/${encodeURIComponent(projectId)}/updates`)
    : mockOr404(mocks.projectUpdates(projectId))

export const fetchProjectSupporters = (projectId: string) =>
  isLive('public')
    ? request<Supporter[]>('GET', `/public/projects/${encodeURIComponent(projectId)}/supporters`)
    : mockOr404(mocks.supporters(projectId))
