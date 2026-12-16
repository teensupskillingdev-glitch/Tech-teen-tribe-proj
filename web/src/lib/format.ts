const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const whole = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 })

/** 248600000 → "₦248.6M" */
export const nairaCompact = (amount: number) => `₦${compact.format(amount)}`

/** 3250000 → "₦3,250,000" */
export const naira = (amount: number) => `₦${whole.format(amount)}`

/** 1200 → "1.2K" */
export const countCompact = (n: number) => compact.format(n)

export const daysLeftLabel = (days: number) =>
  days <= 0 ? 'Ended' : `${days} day${days === 1 ? '' : 's'} left`

export const clampPercent = (p: number) => Math.min(100, Math.max(0, p))

/** 1750000 → "₦1.75m", 250000 → "₦250k" */
export function nairaShort(amount: number) {
  const fmt = (n: number) => n.toLocaleString('en', { maximumFractionDigits: 2 })
  if (amount >= 1_000_000) return `₦${fmt(amount / 1_000_000)}m`
  if (amount >= 1_000) return `₦${fmt(amount / 1_000)}k`
  return naira(amount)
}

const DAY = 86_400_000

/** Whole days from now until an ISO date; 0 once it has passed. */
export const daysUntil = (iso: string) =>
  Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / DAY))

/** "2026-10-22" → "22 Oct 2026" */
export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** "2026-10-05" → "5 October 2026" */
export const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** "2 days ago", "1 week ago", then a date. */
export function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / DAY)
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) {
    const weeks = Math.floor(days / 7)
    return `${weeks} week${weeks === 1 ? '' : 's'} ago`
  }
  return shortDate(iso)
}

/** 84 → "1:24" */
export const duration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`

/** 245760 → "240 KB" */
export const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`
