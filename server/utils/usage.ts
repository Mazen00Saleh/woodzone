// Storage accounting for Supabase's Free plan.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '~~/app/types/database.types'

export const STORAGE_LIMIT_BYTES = 1024 ** 3 // 1 GB in total
export const BLOCK_AT = 0.95

export type UsageReport = { bytes: number; files: number; limitBytes: number }

/** Exact storage used by published and draft media, from the sizes we record in the database. */
export async function buildUsageReport(client: SupabaseClient<Database>): Promise<UsageReport> {
  let bytes = 0
  let files = 0
  for (let from = 0; from < 100000; from += 1000) {
    const { data, error } = await client.from('project_media').select('size_bytes').range(from, from + 999)
    if (error) throw error
    for (const row of data) {
      bytes += row.size_bytes ?? 0
      files++
    }
    if (data.length < 1000) break
  }
  return { bytes, files, limitBytes: STORAGE_LIMIT_BYTES }
}
