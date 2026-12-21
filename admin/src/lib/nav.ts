import { useNavigate } from 'react-router'

/**
 * Goes back in history when this tab has an earlier admin page, otherwise to
 * `fallback` (a page opened from a link, or right after signing in).
 * Every admin page sits behind the same sign-in check, so going back never
 * lands on a page the guard would bounce from.
 */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(fallback)
  }
}
