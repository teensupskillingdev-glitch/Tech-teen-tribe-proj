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
