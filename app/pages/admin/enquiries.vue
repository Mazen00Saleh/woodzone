<script setup lang="ts">
import type { Enquiry } from '~/repositories/adminEnquiries'
import { reasonLabel } from '~/data/contactReasons'

definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Enquiries | Wood Zone dashboard', robots: 'noindex, nofollow' })

const { data: enquiries, status, error, refresh } = await useAdminEnquiries()
const { setStatus, remove } = useEnquiryActions()
const loading = computed(() => !enquiries.value.length && (status.value === 'pending' || status.value === 'idle'))

const tab = ref<'inbox' | 'filtered'>('inbox')
const inbox = computed(() => enquiries.value.filter((e) => e.status !== 'filtered'))
const filtered = computed(() => enquiries.value.filter((e) => e.status === 'filtered'))
const shown = computed(() => (tab.value === 'inbox' ? inbox.value : filtered.value))
const newCount = computed(() => inbox.value.filter((e) => e.status === 'new').length)

const open = ref<string | null>(null)
const busy = ref<string | null>(null)
const problem = ref('')

async function act(id: string, fn: () => Promise<void>) {
  busy.value = id
  problem.value = ''
  try {
    await fn()
  } catch {
    problem.value = 'That could not be saved. Please try again.'
  } finally {
    busy.value = null
  }
}
function toggle(e: Enquiry) {
  open.value = open.value === e.id ? null : e.id
  // Opening a new enquiry marks it as seen
  if (open.value === e.id && e.status === 'new') act(e.id, () => setStatus(e.id, 'handled'))
}

const confirm = ref<{ open: () => void; close: () => void }>()
const toDelete = ref<Enquiry | null>(null)
const deleting = ref(false)
const askDelete = (e: Enquiry) => {
  toDelete.value = e
  confirm.value?.open()
}
async function doDelete() {
  if (!toDelete.value) return
  deleting.value = true
  const id = toDelete.value.id
  await act(id, () => remove(id))
  deleting.value = false
  toDelete.value = null
  confirm.value?.close()
}

const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const btn = 'rounded-md border border-stone bg-white px-3 py-1.5 text-xs font-medium text-charcoal/80 hover:border-charcoal/30 disabled:opacity-50'
</script>

<template>
  <div class="max-w-4xl">
    <h1 class="text-xl font-semibold sm:text-2xl">Enquiries</h1>
    <p class="mt-1 text-sm text-charcoal/60">Messages from the contact form. Sales pitches and spam are kept separately in Filtered, never deleted automatically.</p>

    <div class="mt-5 inline-flex rounded-lg border border-stone bg-white p-1" role="tablist">
      <button type="button" role="tab" :aria-selected="tab === 'inbox'" class="rounded-md px-4 py-1.5 text-sm font-medium transition-colors" :class="tab === 'inbox' ? 'bg-stone-light text-charcoal' : 'text-charcoal/60 hover:text-charcoal'" @click="tab = 'inbox'">
        Inbox <span v-if="newCount" class="ml-1.5 rounded-full bg-wood px-1.5 py-0.5 text-[11px] text-white">{{ newCount }}</span>
      </button>
      <button type="button" role="tab" :aria-selected="tab === 'filtered'" class="rounded-md px-4 py-1.5 text-sm font-medium transition-colors" :class="tab === 'filtered' ? 'bg-stone-light text-charcoal' : 'text-charcoal/60 hover:text-charcoal'" @click="tab = 'filtered'">
        Filtered <span class="ml-1 text-charcoal/45">{{ filtered.length }}</span>
      </button>
    </div>

    <p v-if="problem" class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{{ problem }}</p>
    <div v-if="error" class="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      Enquiries could not be loaded. <button type="button" class="ml-2 font-medium underline" @click="() => refresh()">Try again</button>
    </div>

    <div v-else class="mt-4 overflow-hidden rounded-xl border border-stone bg-white">
      <div v-if="loading" class="space-y-3 p-5"><div v-for="n in 3" :key="n" class="h-5 animate-pulse rounded bg-stone-light" /></div>
      <p v-else-if="!shown.length" class="p-8 text-center text-sm text-charcoal/55">
        {{ tab === 'inbox' ? 'No enquiries yet. They will appear here when someone uses the contact form.' : 'Nothing filtered. Sales pitches and spam would be kept here.' }}
      </p>

      <ul v-else class="divide-y divide-stone">
        <li v-for="e in shown" :key="e.id">
          <button type="button" class="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#faf9f7]" :aria-expanded="open === e.id" @click="toggle(e)">
            <span class="min-w-0">
              <span class="flex items-center gap-2">
                <span class="truncate text-sm" :class="e.status === 'new' ? 'font-semibold' : 'font-medium text-charcoal/80'">{{ e.name }}</span>
                <span v-if="e.status === 'new'" class="h-2 w-2 shrink-0 rounded-full bg-wood" aria-label="New" />
              </span>
              <span class="mt-0.5 block truncate text-xs text-charcoal/55">{{ e.message }}</span>
            </span>
            <span class="shrink-0 text-xs text-charcoal/45">{{ when(e.created_at) }}</span>
          </button>

          <div v-if="open === e.id" class="space-y-3 border-t border-stone bg-[#faf9f7] px-4 py-4 text-sm">
            <p class="whitespace-pre-wrap leading-relaxed">{{ e.message }}</p>
            <dl class="grid gap-x-6 gap-y-1 text-xs text-charcoal/65 sm:grid-cols-2">
              <div><dt class="inline text-charcoal/45">Email </dt><dd class="inline"><a :href="`mailto:${e.email}`" class="font-medium text-wood underline">{{ e.email }}</a></dd></div>
              <div v-if="e.phone"><dt class="inline text-charcoal/45">Phone </dt><dd class="inline"><a :href="`tel:${e.phone}`" class="font-medium text-wood underline">{{ e.phone }}</a></dd></div>
              <div><dt class="inline text-charcoal/45">About </dt><dd class="inline">{{ reasonLabel(e.reason) }}</dd></div>
              <div v-if="e.service"><dt class="inline text-charcoal/45">Service </dt><dd class="inline">{{ e.service }}</dd></div>
            </dl>
            <p v-if="e.status === 'filtered' && e.spam_reasons.length" class="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Filtered because: {{ e.spam_reasons.join('; ') }} (score {{ e.spam_score }})
            </p>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <a :href="`mailto:${e.email}?subject=${encodeURIComponent('Re: your enquiry to Wood Zone')}`" :class="btn">Reply by email</a>
              <button v-if="e.status === 'filtered'" type="button" :class="btn" :disabled="busy === e.id" @click="act(e.id, () => setStatus(e.id, 'new'))">Move to Inbox</button>
              <template v-else>
                <button type="button" :class="btn" :disabled="busy === e.id" @click="act(e.id, () => setStatus(e.id, e.status === 'handled' ? 'new' : 'handled'))">{{ e.status === 'handled' ? 'Mark as unread' : 'Mark as handled' }}</button>
                <button type="button" :class="btn" :disabled="busy === e.id" @click="act(e.id, () => setStatus(e.id, 'filtered'))">Move to Filtered</button>
              </template>
              <button type="button" class="ml-auto rounded-md px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50" @click="askDelete(e)">Delete</button>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <ConfirmDialog ref="confirm" title="Delete this enquiry?" message="It will be permanently deleted. This cannot be undone." confirm-label="Delete" danger :busy="deleting" @confirm="doDelete" />
  </div>
</template>
