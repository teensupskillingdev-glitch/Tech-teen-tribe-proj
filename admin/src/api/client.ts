// Fetch wrapper for the Express API (routes at its root, e.g. /public/stats). Adds the signed-in user's
// Supabase token to every request and resolves to { data, error }, the same
// shape supabase-js uses, so screens handle errors one way.
//
// Identical in web/ and admin/: change both copies together.
import { supabase } from '../lib/supabase'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export type ApiError = { message: string; status?: number; cause?: unknown }
export type ApiResult<T> = { data: T; error: null } | { data: null; error: ApiError }

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function request<T>(
  method: Method,
  path: string,
  body?: unknown,
  { isForm = false }: { isForm?: boolean } = {},
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {}
  if (supabase) {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) headers.Authorization = `Bearer ${session.access_token}`
  }
  if (body && !isForm) headers['Content-Type'] = 'application/json'

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? (isForm ? (body as BodyInit) : JSON.stringify(body)) : undefined,
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      return {
        data: null,
        // The body has only a message; the guards and 404 pages need the status.
        error: { message: res.statusText || 'Something went wrong', ...json.error, status: res.status },
      }
    }
    return { data: (json.data ?? json) as T, error: null }
  } catch (cause) {
    return { data: null, error: { message: 'Network error', cause } }
  }
}

/** Builds "?a=1&b=2", leaving out empty values. */
export function toQuery(params: Record<string, string | number | undefined | null>) {
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') qs.set(key, String(value))
  }
  const s = qs.toString()
  return s ? `?${s}` : ''
}
