// Free-tier accounting for Cloudflare R2.
import type { H3Event } from 'h3'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '~~/app/types/database.types'

export const R2_FREE = {
  storageBytes: 10 * 1024 ** 3, // 10 GB-month
  classA: 1_000_000, // writes, lists
  classB: 10_000_000 // reads
}
export const WARN_AT = 0.8
export const BLOCK_AT = 0.95

export type UsageReport = {
  month: string
  limits: typeof R2_FREE
  storage: { bytes: number; files: number }
  operations: { available: boolean; classA: number; classB: number; cloudflareStorageBytes: number | null } | null
}

/** Exact storage used by published and draft media, from the sizes we record in the database. */
export async function storageFromDb(client: SupabaseClient<Database>) {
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
  return { bytes, files }
}

// Cloudflare actions: free = deletes/aborts; Class B = reads; everything else = Class A (writes, lists).
const FREE_ACTIONS = new Set(['DeleteObject', 'DeleteObjects', 'DeleteBucket', 'AbortMultipartUpload'])
const classOf = (action: string): 'free' | 'A' | 'B' =>
  FREE_ACTIONS.has(action) ? 'free' : /^(Get|Head)|^UsageSummary$/.test(action) ? 'B' : 'A'

let cache: { at: number; value: NonNullable<UsageReport['operations']> } | null = null

/** This month's operations from Cloudflare analytics (needs the optional read-only token). Cached for 60 s. */
export async function operationsFromCloudflare(event: H3Event): Promise<UsageReport['operations']> {
  const { cloudflareAnalyticsToken, r2 } = useRuntimeConfig(event)
  if (!cloudflareAnalyticsToken || !r2.accountId) return null
  if (cache && Date.now() - cache.at < 60_000) return cache.value

  const now = new Date()
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString()
  const query = `query($accountTag:String!,$start:Time!,$end:Time!){viewer{accounts(filter:{accountTag:$accountTag}){
    ops: r2OperationsAdaptiveGroups(limit:200,filter:{datetime_geq:$start,datetime_leq:$end}){sum{requests} dimensions{actionType}}
    storage: r2StorageAdaptiveGroups(limit:1,filter:{datetime_geq:$start,datetime_leq:$end},orderBy:[datetime_DESC]){max{payloadSize metadataSize} dimensions{datetime}}
  }}}`
  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cloudflareAnalyticsToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { accountTag: r2.accountId, start, end: now.toISOString() } })
    })
    const json = (await res.json()) as any
    const account = json?.data?.viewer?.accounts?.[0]
    if (!res.ok || !account) return null
    let classA = 0
    let classB = 0
    for (const g of account.ops ?? []) {
      const c = classOf(g.dimensions.actionType)
      if (c === 'A') classA += g.sum.requests
      else if (c === 'B') classB += g.sum.requests
    }
    const s = account.storage?.[0]?.max
    const value = {
      available: true,
      classA,
      classB,
      cloudflareStorageBytes: s ? (s.payloadSize ?? 0) + (s.metadataSize ?? 0) : null
    }
    cache = { at: Date.now(), value }
    return value
  } catch {
    return null
  }
}

export async function buildUsageReport(event: H3Event, client: SupabaseClient<Database>): Promise<UsageReport> {
  const [storage, operations] = await Promise.all([storageFromDb(client), operationsFromCloudflare(event)])
  const now = new Date()
  return { month: now.toISOString().slice(0, 7), limits: R2_FREE, storage, operations }
}
