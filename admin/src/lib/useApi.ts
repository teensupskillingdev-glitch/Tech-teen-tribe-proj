import { useCallback, useEffect, useState } from 'react'
import type { ApiError, ApiResult } from '../api'

type Settled<T> = { key: string; data: T | null; error: ApiError | null }

/**
 * Runs an API call when `deps` change and tracks loading and error.
 * `deps` must be JSON-serialisable. Responses that arrive after a newer
 * call started are ignored; the last data stays visible while reloading.
 */
export function useApi<T>(call: () => Promise<ApiResult<T>>, deps: unknown[]) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const key = JSON.stringify([...deps, attempt])

  useEffect(() => {
    let current = true
    call().then(({ data, error }) => {
      if (current) setSettled({ key, data, error })
    })
    return () => {
      current = false
    }
    // `key` captures deps and retries; `call` is a new closure every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const loading = settled?.key !== key
  return {
    data: settled?.data ?? null,
    error: loading ? null : (settled?.error ?? null),
    loading,
    retry,
  }
}
