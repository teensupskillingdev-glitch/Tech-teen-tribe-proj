// Fetch wrapper for the Express API (/api/v1). Every call resolves to
// { data, error }, the same shape supabase-js uses, so screens handle errors one way.

const BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? ''

export type ApiError = { message: string; status?: number; cause?: unknown }
export type ApiResult<T> = { data: T; error: null } | { data: null; error: ApiError }

// Public screens need no token. When Supabase Auth is added (src/lib/supabase),
// register a getter that returns session.access_token so school and admin
// routes carry the signed-in user's token.
let getAccessToken: () => Promise<string | null> = async () => null

export function setAccessTokenGetter(getter: () => Promise<string | null>) {
  getAccessToken = getter
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function request<T>(
  method: Method,
  path: string,
  body?: unknown,
  { isForm = false }: { isForm?: boolean } = {},
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {}
  const token = await getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`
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
        error: json.error ?? { message: res.statusText, status: res.status },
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
