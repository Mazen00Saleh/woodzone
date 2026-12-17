import { countNewEnquiries, deleteEnquiry, listEnquiries, setEnquiryStatus, type EnquiryStatus } from '~/repositories/adminEnquiries'

export const useAdminEnquiries = () => {
  const client = useSupabaseClient()
  return useAsyncData('admin-enquiries', () => listEnquiries(client), { server: false, lazy: true, default: () => [] })
}

/** Number of unread enquiries, for the menu badge. */
export const useNewEnquiryCount = () => {
  const client = useSupabaseClient()
  return useAsyncData('admin-enquiry-count', () => countNewEnquiries(client).catch(() => 0), { server: false, lazy: true, default: () => 0 })
}

export const useEnquiryActions = () => {
  const client = useSupabaseClient()
  const refresh = () => Promise.all([refreshNuxtData('admin-enquiries'), refreshNuxtData('admin-enquiry-count')])
  return {
    async setStatus(id: string, status: EnquiryStatus) {
      await setEnquiryStatus(client, id, status)
      await refresh()
    },
    async remove(id: string) {
      await deleteEnquiry(client, id)
      await refresh()
    }
  }
}
