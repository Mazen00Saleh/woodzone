// Database access for projects. Pages and components never call Supabase directly; they go through
// these functions (via composables on the app side, or server routes). Relative imports keep this file
// usable from both the Nuxt app and Nitro server routes.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database.types'
import type { ProjectWithMedia } from '../types/models'

export type DbClient = SupabaseClient<Database>

// Embeds each project's media through the project_id foreign key, ordered for display.
const PROJECT_WITH_MEDIA = '*, media:project_media!project_media_project_id_fkey(*)' as const

/**
 * Published projects, newest first. The explicit is_published filter keeps public pages identical for
 * visitors and signed-in admins (RLS lets admins read drafts too).
 */
export async function listPublishedProjects(client: DbClient, opts: { limit?: number } = {}): Promise<ProjectWithMedia[]> {
  let query = client
    .from('projects')
    .select(PROJECT_WITH_MEDIA)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .order('position', { referencedTable: 'media', ascending: true })
  if (opts.limit) query = query.limit(opts.limit)

  const { data, error } = await query
  if (error) throw error
  // `kind` is narrowed to 'image' | 'video' by a CHECK constraint the generated types cannot express.
  return (data ?? []) as ProjectWithMedia[]
}

export async function getPublishedProjectBySlug(client: DbClient, slug: string): Promise<ProjectWithMedia | null> {
  const { data, error } = await client
    .from('projects')
    .select(PROJECT_WITH_MEDIA)
    .eq('slug', slug)
    .eq('is_published', true)
    .order('position', { referencedTable: 'media', ascending: true })
    .maybeSingle()
  if (error) throw error
  return data as ProjectWithMedia | null
}

/** Resolves a permanent QR token to the slug of a published project, or null. */
export async function findPublishedSlugByQrToken(client: DbClient, token: string): Promise<string | null> {
  const { data, error } = await client
    .from('projects')
    .select('slug')
    .eq('qr_token', token)
    .eq('is_published', true)
    .maybeSingle()
  if (error) throw error
  return data?.slug ?? null
}
