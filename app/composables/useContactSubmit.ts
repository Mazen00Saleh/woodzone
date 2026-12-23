import type { ContactPayload } from '~/types'

export type ContactResult = { ok: true } | { ok: false; message: string }

/** Sends the enquiry to our own server route, which runs the spam checks and saves it for the dashboard. */
export const useContactSubmit = () => {
  const submitting = ref(false)
  const startedAt = Date.now() // when the visitor opened the form (a very fast submit is rejected as a bot)

  const submit = async (payload: ContactPayload, extras: { token: string; website: string }): Promise<ContactResult> => {
    submitting.value = true
    try {
      await $fetch('/api/contact', { method: 'POST', body: { ...payload, ...extras, startedAt } })
      return { ok: true }
    } catch (e) {
      const err = e as { statusCode?: number; data?: { statusMessage?: string }; statusMessage?: string }
      const message = err.data?.statusMessage || err.statusMessage
      // Server messages for 4xx are written for visitors; anything else gets a safe generic line.
      return { ok: false, message: err.statusCode && err.statusCode < 500 && message ? message : 'We could not send your message right now.' }
    } finally {
      submitting.value = false
    }
  }
  return { submit, submitting }
}
