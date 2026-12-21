import { useCallback, useEffect, useState } from 'react'
import { searchProjects, type ApiError, type ProjectCard, type ProjectSearchFilters } from '../api'

/**
 * Cards per page for this screen: one column on phones, two on tablets, three
 * on wide screens, four rows each (six on phones, where the list is long).
 */
function pageSizeForScreen() {
  const width = typeof window === 'undefined' ? 1280 : window.innerWidth
  return width < 768 ? 6 : width < 1200 ? 8 : 12
}

type Loaded = { key: string; page: number; items: ProjectCard[]; total: number }
type Failed = { key: string; page: number; error: ApiError }

/**
 * searchProjects, one page at a time, for a "Load more" list. Changing the
 * filters starts again from page 1. The page size depends on the screen.
 */
export function useProjectPages(filters: Omit<ProjectSearchFilters, 'page' | 'pageSize'>) {
  // Chosen once, so pages don't shift if the window is resized mid-list.
  const [pageSize] = useState(pageSizeForScreen)
  const key = JSON.stringify({ ...filters, pageSize })
  const [wanted, setWanted] = useState({ key, page: 1 })
  const page = wanted.key === key ? wanted.page : 1
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState<Failed | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    searchProjects({ ...JSON.parse(key), page }).then(({ data, error }) => {
      if (!current) return
      if (error || !data) {
        setFailed({ key, page, error: error ?? { message: 'No projects returned' } })
        return
      }
      setFailed(null)
      setLoaded((prev) => {
        const before = page > 1 && prev?.key === key ? prev.items : []
        const seen = new Set(before.map((p) => p.id))
        return { key, page, items: [...before, ...data.items.filter((p) => !seen.has(p.id))], total: data.total }
      })
    })
    return () => {
      current = false
    }
  }, [key, page, attempt])

  const mine = loaded?.key === key ? loaded : null
  const error = failed?.key === key && failed.page === page ? failed.error : null
  const items = mine?.items ?? []
  const total = mine?.total ?? null

  return {
    items,
    total,
    error,
    /** First page still loading (nothing to show yet). */
    loading: !error && !mine,
    /** A further page is loading under the cards already shown. */
    loadingMore: !error && !!mine && mine.page < page,
    hasMore: !!mine && mine.page === page && items.length < mine.total,
    loadMore: useCallback(() => setWanted({ key, page: page + 1 }), [key, page]),
    retry: useCallback(() => setAttempt((n) => n + 1), []),
  }
}
