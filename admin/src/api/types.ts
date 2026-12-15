// Response shapes from the Alumni Fund API reference (admin functions).

export type CurrentUser = {
  id: string
  email: string
  username: string | null
  role: 'school' | 'admin'
  schoolId: string | null
}
