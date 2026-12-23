<script setup lang="ts">
import type { ContactPayload } from '~/types'
import { contactReasons } from '~/data/contactReasons'

const { data: services } = await useServices()
const { data: company } = await useCompany()
const { submit, submitting } = useContactSubmit()
const serviceOptions = computed(() => (services.value ?? []).map((s) => ({ value: s.title, label: s.title })))
const reasonOptions = contactReasons.map((r) => ({ value: r.value, label: r.label }))

const blank = (): ContactPayload => ({ name: '', email: '', phone: '', service: '', reason: '', message: '' })
const form = reactive<ContactPayload>(blank())
const errors = reactive<Partial<Record<keyof ContactPayload, string>>>({})
const sent = ref(false)
const failure = ref('')

// Hidden trap field (real visitors never see or fill it) and the Turnstile bot check
const trap = ref('')
const token = ref('')
const turnstile = ref<{ reset: () => void; enabled: boolean }>()
const verifying = computed(() => !!turnstile.value?.enabled && !token.value)
const needsTick = ref(false)
const checkFailed = ref(false)
function retryCheck() {
  checkFailed.value = false
  needsTick.value = false
  turnstile.value?.reset()
}

const validate = () => {
  const e: typeof errors = {}
  if (form.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email address.'
  if (form.phone && !/^[+\d][\d\s()-]{5,}$/.test(form.phone)) e.phone = 'Please enter a valid phone number.'
  if (!form.reason) e.reason = 'Please choose what brings you here.'
  if (form.message.trim().length < 10) e.message = 'Please tell us a little about your project (10+ characters).'
  Object.keys(errors).forEach((k) => delete errors[k as keyof ContactPayload])
  Object.assign(errors, e)
  return Object.keys(e).length === 0
}

const onSubmit = async () => {
  failure.value = ''
  if (!validate()) return
  const result = await submit({ ...form }, { token: token.value, website: trap.value })
  if (result.ok) {
    Object.assign(form, blank())
    sent.value = true
  } else {
    failure.value = result.message
    checkFailed.value = false
    turnstile.value?.reset() // a Turnstile token only works once
  }
}

const field = 'w-full rounded-2xl border border-white/80 bg-white/55 px-4 py-3 text-ink shadow-[inset_0_1px_2px_rgb(29_43_69/0.06)] backdrop-blur transition-colors placeholder:text-ink/40 focus:border-dusk focus:bg-white/80 focus:outline-none'
const label = 'mb-1.5 block text-sm font-medium text-ink/70'
</script>

<template>
  <div v-if="sent" role="status">
    <h2 class="text-3xl">Message sent</h2>
    <p class="mt-4 text-ink/80">Thank you. The Wood Zone team has received your message and will get back to you.</p>
    <BaseButton variant="outline" class="mt-8" @click="sent = false">Send another message</BaseButton>
  </div>

  <form v-else novalidate class="space-y-5" @submit.prevent="onSubmit">
    <div>
      <label for="reason" :class="label">What brings you here? *</label>
      <SelectField id="reason" v-model="form.reason" :options="reasonOptions" empty-label="Choose one" />
      <p v-if="errors.reason" class="mt-1 text-sm text-red-700" role="alert">{{ errors.reason }}</p>
      <p v-if="form.reason === 'offering'" class="mt-2 rounded-2xl bg-white/50 px-4 py-3 text-sm text-ink/70">
        Thank you for getting in touch. Messages offering services or partnerships are reviewed separately and may take longer to answer.
      </p>
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <div>
        <label for="name" :class="label">Name *</label>
        <input id="name" v-model="form.name" :class="field" autocomplete="name" :aria-invalid="!!errors.name" aria-describedby="name-err" />
        <p id="name-err" class="mt-1 min-h-5 text-sm text-red-700">{{ errors.name }}</p>
      </div>
      <div>
        <label for="email" :class="label">Email *</label>
        <input id="email" v-model="form.email" type="email" :class="field" autocomplete="email" :aria-invalid="!!errors.email" aria-describedby="email-err" />
        <p id="email-err" class="mt-1 min-h-5 text-sm text-red-700">{{ errors.email }}</p>
      </div>
      <div>
        <label for="phone" :class="label">Phone</label>
        <input id="phone" v-model="form.phone" type="tel" :class="field" autocomplete="tel" :aria-invalid="!!errors.phone" aria-describedby="phone-err" />
        <p id="phone-err" class="mt-1 min-h-5 text-sm text-red-700">{{ errors.phone }}</p>
      </div>
      <div v-if="form.reason !== 'offering'">
        <label for="service" :class="label">Service</label>
        <SelectField id="service" v-model="form.service" :options="serviceOptions" empty-label="Select a service" />
      </div>
    </div>

    <div>
      <label for="message" :class="label">{{ form.reason === 'offering' ? 'Your message *' : 'Project details *' }}</label>
      <textarea id="message" v-model="form.message" rows="6" :class="field" maxlength="4000" :aria-invalid="!!errors.message" aria-describedby="message-err" />
      <p id="message-err" class="mt-1 min-h-5 text-sm text-red-700">{{ errors.message }}</p>
    </div>

    <!-- Trap for bots: hidden from people and screen readers, ignored by the browser's autofill. -->
    <div class="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
      <label for="company-site">Leave this field empty</label>
      <input id="company-site" v-model="trap" type="text" name="company-site" tabindex="-1" autocomplete="off" />
    </div>

    <TurnstileWidget ref="turnstile" v-model="token" @interactive="(v) => (needsTick = v)" @failed="checkFailed = true" />
    <div v-if="checkFailed" class="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
      <p>We could not confirm that you are human. Some browsers, extensions or networks block the check.</p>
      <p class="mt-1">
        <button type="button" class="font-medium underline" @click="retryCheck">Try again</button>, or reach us directly on
        <a :href="`tel:${company?.phone}`" class="font-medium underline">{{ company?.phone }}</a> or
        <a :href="`mailto:${company?.email}`" class="font-medium underline">{{ company?.email }}</a>.
      </p>
    </div>
    <p v-if="needsTick && verifying" class="-mt-2 text-sm text-ink/60">Please tick the box above to confirm you are human.</p>

    <div v-if="failure" class="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
      <p>{{ failure }}</p>
      <p class="mt-1">
        You can also call <a :href="`tel:${company?.phone}`" class="font-medium underline">{{ company?.phone }}</a>
        or email <a :href="`mailto:${company?.email}`" class="font-medium underline">{{ company?.email }}</a>.
      </p>
    </div>

    <!-- Told before sending: what we use, why, how long and where (Jordan's Personal Data Protection Law, articles 5, 9 and 15). -->
    <p class="text-sm leading-relaxed text-ink/70">
      By sending this form, you agree that Wood Zone may use these details to answer your enquiry, keep them for up to 12 months after our
      last contact, and store them in Germany. See our
      <NuxtLink to="/privacy" target="_blank" class="font-medium text-ink underline underline-offset-4">privacy policy</NuxtLink>.
    </p>

    <BaseButton type="submit" :disabled="submitting || verifying" class="disabled:opacity-60">
      {{ submitting ? 'Sending…' : verifying ? (needsTick ? 'Tick the box to send' : 'Checking…') : 'Send message' }}
    </BaseButton>
  </form>
</template>
