<script setup lang="ts">
definePageMeta({ layout: false })
useSeoMeta({ title: 'Sign in | Wood Zone dashboard', robots: 'noindex, nofollow' })

const { signIn } = useAdminAuth()
const route = useRoute()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const submitting = ref(false)
const errorMessage = ref('')

async function onSubmit() {
  errorMessage.value = ''
  if (!email.value.trim() || !password.value) {
    errorMessage.value = 'Enter your email and password.'
    return
  }
  submitting.value = true
  const result = await signIn(email.value, password.value)
  submitting.value = false
  if (!result.ok) {
    errorMessage.value = result.message
    password.value = ''
    return
  }
  await navigateTo(safeAdminRedirect(route.query.redirect))
}

const field =
  'w-full rounded-md border border-stone bg-white px-3.5 py-2.5 text-charcoal transition-colors placeholder:text-charcoal/40 focus:border-wood focus:outline-none focus:ring-2 focus:ring-wood/15'
</script>

<template>
  <div class="admin-ui flex min-h-[100dvh] items-center justify-center bg-[#f6f5f2] px-5 py-12">
    <div class="w-full max-w-sm">
      <img src="/images/logo/logo-dark.png" alt="Wood Zone" class="mx-auto h-12 w-auto" width="800" height="362" />

      <div class="mt-8 rounded-xl border border-stone bg-white p-6 shadow-sm sm:p-8">
        <h1 class="text-xl font-semibold">Sign in to the dashboard</h1>
        <p class="mt-1.5 text-sm text-charcoal/60">Manage projects, photos, videos and QR codes.</p>

        <form class="mt-6 space-y-4" novalidate @submit.prevent="onSubmit">
          <div>
            <label for="email" class="mb-1.5 block text-sm font-medium text-charcoal/80">Email</label>
            <input id="email" v-model="email" type="email" autocomplete="username" :class="field" required />
          </div>
          <div>
            <label for="password" class="mb-1.5 block text-sm font-medium text-charcoal/80">Password</label>
            <div class="relative">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                :class="[field, 'pr-16']"
                required
              />
              <button
                type="button"
                class="absolute inset-y-0 right-0 px-3 text-xs font-medium text-charcoal/60 hover:text-charcoal"
                :aria-pressed="showPassword"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
          </div>

          <p v-if="errorMessage" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{{ errorMessage }}</p>

          <button
            type="submit"
            class="w-full rounded-md bg-wood px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-wood-light disabled:opacity-60"
            :disabled="submitting"
          >
            {{ submitting ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>
      </div>

      <p class="mt-6 text-center text-xs text-charcoal/50">Forgot your password? Ask your website administrator to reset it.</p>
    </div>
  </div>
</template>
