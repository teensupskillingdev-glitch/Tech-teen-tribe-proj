import type { ContributionReceipt } from '../api'

/** The receipt of an anonymous pledge: `visibleAs` is "Anonymous Supporter". */
export const isAnonymousReceipt = (r: ContributionReceipt) => r.visibleAs.trim().toLowerCase().startsWith('anonymous')
