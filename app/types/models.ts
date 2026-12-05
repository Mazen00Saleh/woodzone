// App-facing models built on the database types. UI code imports from here, not from database.types.ts.
import type { Tables, TablesInsert, TablesUpdate } from './database.types'

// `kind` is limited to these values by a CHECK constraint, which generated types do not capture.
export type MediaKind = 'image' | 'video'

export type ProjectRecord = Tables<'projects'>
export type ProjectMediaRecord = Omit<Tables<'project_media'>, 'kind'> & { kind: MediaKind }

/** A project together with its media, ordered by `position`. */
export type ProjectWithMedia = ProjectRecord & { media: ProjectMediaRecord[] }

/** Fields an admin edits in the project form. qr_token, timestamps and ids are managed by the database. */
export type ProjectFormInput = Pick<TablesInsert<'projects'>, 'title' | 'slug' | 'summary' | 'description' | 'is_published'>
export type ProjectUpdateInput = Pick<
  TablesUpdate<'projects'>,
  'title' | 'slug' | 'summary' | 'description' | 'is_published' | 'cover_media_id'
>

export const MEDIA_BUCKET = 'project-media'
/** Per-file upload limit; matches the bucket setting (Supabase Free plan). */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024
export const ACCEPTED_MEDIA_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime'
] as const
