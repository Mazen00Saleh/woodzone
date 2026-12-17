// Permanent QR link: /q/<token> → /projects/<slug>.
// The token never changes, so printed codes keep working even if the project's slug is edited.
// 302 (not 301) so browsers don't cache a slug that may change later.
import { serverSupabaseClient } from '#supabase/server'
import type { Database } from '~~/app/types/database.types'
import { findPublishedSlugByQrToken } from '~~/app/repositories/projects'

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{12}$/

export default defineEventHandler(async (event) => {
  const token = getRouterParam(event, 'token') ?? ''
  setResponseHeader(event, 'Cache-Control', 'no-store')

  if (!TOKEN_PATTERN.test(token)) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  }

  const client = await serverSupabaseClient<Database>(event)
  const slug = await findPublishedSlugByQrToken(client, token)
  if (!slug) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  }

  return sendRedirect(event, `/projects/${encodeURIComponent(slug)}`, 302)
})
