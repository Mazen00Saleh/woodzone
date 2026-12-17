<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: () => (notFound.value ? 'Not found | Wood Zone' : 'Something went wrong | Wood Zone'), robots: 'noindex' })
</script>

<template>
  <div class="flex min-h-[100dvh] flex-col">
    <Container class="py-6">
      <img src="/images/logo/logo-dark.png" alt="Wood Zone" class="h-11 w-auto" width="800" height="362" />
    </Container>
    <Container class="flex flex-1 flex-col justify-center pb-24">
      <div class="glass glass-shine max-w-2xl rounded-5xl p-8 sm:p-12">
        <p class="eyebrow">{{ error.statusCode }}</p>
        <h1 class="mt-3 text-4xl sm:text-5xl">{{ notFound ? 'This page isn’t available' : 'Something went wrong' }}</h1>
        <p class="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">
          {{ notFound ? 'The project or page you are looking for does not exist or is not published.' : 'Please try again in a moment.' }}
        </p>
        <div class="mt-8">
          <BaseButton @click="clearError({ redirect: '/' })">Back to home</BaseButton>
        </div>
      </div>
    </Container>
  </div>
</template>
