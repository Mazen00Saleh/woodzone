// Supabase Storage helpers for project photos and videos. Everything runs with the signed-in admin's own session
// (see requireAdmin), so the bucket's admin-only rules apply and the app needs no secret storage key.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '~~/app/types/database.types'

type Client = SupabaseClient<Database>

export const MEDIA_TYPES: Record<string, { kind: 'image' | 'video'; ext: string }> = {
  'image/jpeg': { kind: 'image', ext: 'jpg' },
  'image/png': { kind: 'image', ext: 'png' },
  'image/webp': { kind: 'image', ext: 'webp' },
  'image/avif': { kind: 'image', ext: 'avif' },
  'video/mp4': { kind: 'video', ext: 'mp4' }
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const KEY_RE = /^projects\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|avif|mp4)$/i
export const isValidMediaKey = (key: unknown): key is string => typeof key === 'string' && KEY_RE.test(key)

/** Files never change once stored (a replacement gets a new name), so browsers may keep them for a year. */
export const CACHE_CONTROL = 'max-age=31536000'

const bucket = (client: Client) => client.storage.from(MEDIA_BUCKET)

/** A time-limited upload URL for exactly one new file. The bucket itself enforces the file type and the 50 MB limit. */
export async function signUpload(client: Client, key: string) {
  const { data, error } = await bucket(client).createSignedUploadUrl(key)
  if (error) throw createError({ statusCode: 502, statusMessage: 'Storage did not accept the upload.' })
  return data.signedUrl
}

/** Deletes files and returns the ones that are still there. Files that were already gone count as deleted. */
export async function deleteObjects(client: Client, keys: string[]): Promise<string[]> {
  const failed: string[] = []
  for (let i = 0; i < keys.length; i += 100) {
    const batch = keys.slice(i, i + 100)
    const { data, error } = await bucket(client).remove(batch)
    if (error) {
      failed.push(...batch)
      continue
    }
    // Storage reports no error for a file it did not delete, so check anything missing from its answer.
    const removed = new Set(data.map((file) => file.name))
    for (const key of batch.filter((k) => !removed.has(k))) {
      const [folder, name] = [key.slice(0, key.lastIndexOf('/')), key.slice(key.lastIndexOf('/') + 1)]
      const { data: found, error: lookup } = await bucket(client).list(folder, { search: name })
      if (lookup || found.length) failed.push(key)
    }
  }
  return failed
}

export async function listProjectKeys(client: Client, projectId: string) {
  const folder = `projects/${projectId}`
  const keys: string[] = []
  for (let offset = 0; offset < 20_000; offset += 1000) {
    const { data, error } = await bucket(client).list(folder, { limit: 1000, offset })
    if (error) throw createError({ statusCode: 502, statusMessage: 'Stored files could not be listed.' })
    keys.push(...data.map((file) => `${folder}/${file.name}`))
    if (data.length < 1000) break
  }
  return keys
}
