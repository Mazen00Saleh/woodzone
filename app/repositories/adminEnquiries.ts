// Dashboard-side access to contact enquiries. Only admins can read or change them (row-level security).
import type { DbClient } from './projects'
import type { Tables } from '../types/database.types'

export type Enquiry = Tables<'contact_messages'>
export type EnquiryStatus = 'new' | 'handled' | 'filtered'

export async function listEnquiries(client: DbClient): Promise<Enquiry[]> {
  const { data, error } = await client.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(500)
  if (error) throw error
  return data ?? []
}

export async function countNewEnquiries(client: DbClient): Promise<number> {
  const { count, error } = await client.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new')
  if (error) throw error
  return count ?? 0
}

export async function setEnquiryStatus(client: DbClient, id: string, status: EnquiryStatus) {
  const { error } = await client.from('contact_messages').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteEnquiry(client: DbClient, id: string) {
  const { error } = await client.from('contact_messages').delete().eq('id', id)
  if (error) throw error
}
