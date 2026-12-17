<script setup lang="ts">
import type { ProjectFormInput } from '~/types/models'

// The Save button lives in the page header (form="project-form"), so the form itself stays short.
const props = defineProps<{ mode: 'create' | 'edit'; initial?: ProjectFormInput; errorMessage?: string }>()
const emit = defineEmits<{ submit: [value: ProjectFormInput] }>()

const form = reactive({
  title: props.initial?.title ?? '',
  slug: props.initial?.slug ?? '',
  summary: props.initial?.summary ?? '',
  is_published: props.initial?.is_published ?? false
})
const original = { slug: props.initial?.slug ?? '', published: props.initial?.is_published ?? false }

// Create: suggest the web address from the title until the owner edits it. Edit: never auto-change it.
const slugEdited = ref(props.mode === 'edit')
watch(
  () => form.title,
  (title) => {
    if (!slugEdited.value) form.slug = slugify(title)
  }
)

const errors = reactive<{ title?: string; slug?: string; summary?: string }>({})

function validate() {
  errors.title = !form.title.trim() ? 'Enter a title.' : form.title.trim().length > PROJECT_LIMITS.title ? `Keep the title under ${PROJECT_LIMITS.title} characters.` : undefined
  // An empty web address is filled with a placeholder so the owner is never blocked (e.g. Arabic titles).
  if (!form.slug.trim()) form.slug = fallbackSlug()
  errors.slug = !SLUG_PATTERN.test(form.slug.trim())
    ? 'Use only lowercase letters, numbers and single hyphens, for example: villa-in-amman.'
    : form.slug.trim().length > PROJECT_LIMITS.slug
      ? `Keep the web address under ${PROJECT_LIMITS.slug} characters.`
      : undefined
  errors.summary = form.summary.length > PROJECT_LIMITS.summary ? `Keep the summary under ${PROJECT_LIMITS.summary} characters.` : undefined
  return !errors.title && !errors.slug && !errors.summary
}

function onSubmit() {
  if (!validate()) return
  emit('submit', { title: form.title, slug: form.slug, summary: form.summary, is_published: form.is_published })
}

const slugChangedWhilePublished = computed(() => props.mode === 'edit' && original.published && form.slug.trim() !== original.slug)

const field =
  'w-full rounded-md border border-stone bg-white px-3 py-2 text-sm text-charcoal transition-colors placeholder:text-charcoal/40 focus:border-wood focus:outline-none focus:ring-2 focus:ring-wood/15'
const label = 'mb-1 block text-xs font-medium text-charcoal/70'
</script>

<template>
  <form id="project-form" class="space-y-4" novalidate @submit.prevent="onSubmit">
    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label for="title" :class="label">Title</label>
        <input id="title" v-model="form.title" type="text" :class="field" :maxlength="PROJECT_LIMITS.title" required :aria-invalid="!!errors.title" />
        <p v-if="errors.title" class="mt-1 text-xs text-red-700" role="alert">{{ errors.title }}</p>
      </div>
      <div>
        <label for="slug" :class="label">Web address</label>
        <div class="flex items-center rounded-md border border-stone bg-white focus-within:border-wood focus-within:ring-2 focus-within:ring-wood/15">
          <span class="select-none pl-3 text-sm text-charcoal/45">/projects/</span>
          <input
            id="slug"
            v-model="form.slug"
            type="text"
            class="w-full bg-transparent py-2 pr-3 pl-0.5 text-sm text-charcoal focus:outline-none"
            :maxlength="PROJECT_LIMITS.slug"
            autocapitalize="none"
            spellcheck="false"
            placeholder="made-from-the-title"
            :aria-invalid="!!errors.slug"
            @input="slugEdited = true"
          />
        </div>
        <p v-if="errors.slug" class="mt-1 text-xs text-red-700" role="alert">{{ errors.slug }}</p>
      </div>
    </div>
    <p v-if="slugChangedWhilePublished" class="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
      This project is published. Changing its web address breaks links people already saved or shared. Its QR code keeps working.
    </p>

    <div>
      <div class="flex items-baseline justify-between">
        <label for="summary" :class="label">Summary <span class="font-normal text-charcoal/45">(optional)</span></label>
        <span class="text-[11px] tabular-nums text-charcoal/45">{{ form.summary.length }}/{{ PROJECT_LIMITS.summary }}</span>
      </div>
      <textarea id="summary" v-model="form.summary" rows="2" :class="field" :maxlength="PROJECT_LIMITS.summary" placeholder="One short line shown under the title and on project cards" :aria-invalid="!!errors.summary" />
      <p v-if="errors.summary" class="mt-1 text-xs text-red-700" role="alert">{{ errors.summary }}</p>
    </div>

    <label class="flex cursor-pointer items-center gap-3 rounded-md border border-stone bg-[#faf9f7] px-3 py-2.5">
      <input v-model="form.is_published" type="checkbox" class="h-4 w-4 accent-[#45241a]" />
      <span class="text-sm"><span class="font-medium">Published</span> <span class="text-charcoal/55">· visitors can see it and open it from its QR code. Untick for a draft.</span></span>
    </label>

    <p v-if="errorMessage" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{{ errorMessage }}</p>
  </form>
</template>
