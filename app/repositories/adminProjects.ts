// Dashboard-side database access. Requires a signed-in admin; RLS rejects everyone else.
// Never sends qr_token, published_at or timestamps: the database manages those.
import type { DbClient } from './projects'
import type { ProjectFormInput, ProjectRecord, ProjectWithMedia } from '../types/models'

export type AdminProjectRow = ProjectRecord & { media_count: number }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = (value: string) => UUID.test(value)

// Embeds media via the project_id relationship (the composite cover key makes a bare embed ambiguous).
const WITH_MEDIA = '*, media:project_media!project_media_project_id_fkey(*)' as const

/** All projects (drafts included), most recently edited first, with how many media items each has. */
export async function listAllProjects(client: DbClient): Promise<AdminProjectRow[]> {
  const { data, error } = await client
    .from('projects')
    .select('*, media:project_media!project_media_project_id_fkey(count)')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map(({ media, ...project }) => ({
    ...project,
    media_count: (media as unknown as { count: number }[])[0]?.count ?? 0
  }))
}

/** One project with its media, or null when the id is malformed or matches nothing. */
export async function getProjectForEdit(client: DbClient, id: string): Promise<ProjectWithMedia | null> {
  if (!isUuid(id)) return null
  const { data, error } = await client
    .from('projects')
    .select(WITH_MEDIA)
    .eq('id', id)
    .order('position', { referencedTable: 'media', ascending: true })
    .maybeSingle()
  if (error) throw error
  return data as ProjectWithMedia | null
}

const clean = (input: ProjectFormInput): ProjectFormInput => ({
  title: input.title.trim(),
  slug: input.slug.trim(),
  summary: input.summary?.trim() || null,
  // The description column is no longer edited in the dashboard; only write it if a caller supplies one,
  // so saving never wipes text that was saved earlier.
  ...(input.description !== undefined ? { description: input.description?.trim() || null } : {}),
  is_published: Boolean(input.is_published)
})

/** Creates a project; the database assigns its permanent QR token. Returns the new id. */
export async function createProject(client: DbClient, input: ProjectFormInput): Promise<string> {
  const { data, error } = await client.from('projects').insert(clean(input)).select('id').single()
  if (error) throw error
  return data.id
}

export async function updateProject(client: DbClient, id: string, input: ProjectFormInput): Promise<void> {
  const { error } = await client.from('projects').update(clean(input)).eq('id', id)
  if (error) throw error
}

/**
 * Deletes a project. The row goes first (its media rows are removed by cascade), so a failure can never
 * leave a published project pointing at missing files. The project's stored files are then removed from
 * storage by folder (through the admin-only server route), which also catches files left by failed uploads.
 * Returns false if file cleanup did not fully succeed.
 */
export async function deleteProject(client: DbClient, id: string): Promise<{ filesRemoved: boolean }> {
  const { data, error } = await client.from('projects').delete().eq('id', id).select('id')
  if (error) throw error
  if (!data?.length) throw Object.assign(new Error('Project not found'), { code: '22P02' })

  try {
    const result = await $fetch<{ failed: number }>(`/api/admin/media/project/${id}`, { method: 'DELETE' })
    return { filesRemoved: result.failed === 0 }
  } catch {
    return { filesRemoved: false }
  }
}
