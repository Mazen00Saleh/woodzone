// Turns database/network errors into plain wording for the dashboard.
export const PROJECT_LIMITS = { title: 200, summary: 500, description: 20000, slug: 120 } as const

type MaybeDbError = { code?: string; message?: string; details?: string; status?: number } | null | undefined

export const projectErrorMessage = (error: unknown): string => {
  const e = error as MaybeDbError
  // Match on the constraint name in the message only. `details` echoes the user's own text and must not be matched.
  const message = (e?.message ?? '').toLowerCase()
  const text = message

  if (e?.code === '23505') {
    if (message.includes('slug')) return 'That web address is already used by another project. Please choose a different one.'
    return 'This item already exists.'
  }
  if (e?.code === '23514') {
    if (text.includes('slug')) return 'The web address can only contain lowercase letters, numbers and single hyphens (for example: villa-in-amman).'
    if (text.includes('title')) return `The title is required and can be up to ${PROJECT_LIMITS.title} characters.`
    if (text.includes('summary')) return `The summary can be up to ${PROJECT_LIMITS.summary} characters.`
    if (text.includes('description')) return `The description can be up to ${PROJECT_LIMITS.description.toLocaleString('en-US')} characters.`
    return 'One of the fields has a value that is not allowed.'
  }
  if (e?.code === '42501' || e?.status === 401 || e?.status === 403 || text.includes('row-level security') || text.includes('jwt')) {
    return 'Your session has expired or you do not have permission. Please sign in again.'
  }
  if (e?.code === '22P02') return 'That project could not be found.'
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'You appear to be offline. Check your connection and try again.'
  return 'Something went wrong. Please try again.'
}
