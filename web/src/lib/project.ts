import type { ProjectDetail, ProjectMedia, ProjectSchool } from '../api'

// Helpers for the reference's loosely described `school` and `media` fields.

export const schoolOf = (school: ProjectSchool | string): ProjectSchool =>
  typeof school === 'string' ? { name: school } : school

export const mediaOf = (media: (ProjectMedia | string)[]): ProjectMedia[] =>
  media.map((m) => (typeof m === 'string' ? { url: m, type: 'image' } : m))

/** The first photo, for small project cards. */
export const coverOf = (p: ProjectDetail) => mediaOf(p.media).find((m) => m.type === 'image')?.url

/** Full address of a project page, for sharing. */
export const projectUrl = (path: string) => new URL(path, window.location.origin).href

/** "alumnifund.app/p/makoko-primary": the address without https://. */
export const displayUrl = (url: string) => url.replace(/^https?:\/\//, '')
