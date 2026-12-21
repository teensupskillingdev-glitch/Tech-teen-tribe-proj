import type { ProjectSort } from '../api'

export const sortOptions: { value: ProjectSort; label: string }[] = [
  { value: 'most_urgent', label: 'Most urgent' },
  { value: 'most_funded', label: 'Most funded' },
  { value: 'least_funded', label: 'Least funded' },
]

export const isProjectSort = (value: string | null): value is ProjectSort =>
  sortOptions.some((o) => o.value === value)
