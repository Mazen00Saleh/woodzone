import type { H3Event } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import type { Database } from '~~/app/types/database.types'

/**
 * Every /api/admin route calls this first. It uses the caller's own Supabase session (cookies) and asks
 * the database whether that user is an admin; anyone else gets 401 before any storage work happens.
 * Returns a client that acts as that admin (row-level security still applies).
 */
export async function requireAdmin(event: H3Event) {
  const client = await serverSupabaseClient<Database>(event)
  const { data, error } = await client.rpc('is_admin')
  if (error || data !== true) {
    throw createError({ statusCode: 401, statusMessage: 'Not authorised' })
  }
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return client
}
