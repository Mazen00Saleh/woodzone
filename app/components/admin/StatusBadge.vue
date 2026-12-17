<script setup lang="ts">
defineProps<{ published: boolean }>()
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
    :class="published ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-light text-charcoal/70'"
  >
    <span class="h-1.5 w-1.5 rounded-full" :class="published ? 'bg-emerald-600' : 'bg-charcoal/40'" aria-hidden="true" />
    {{ published ? 'Published' : 'Draft' }}
  </span>
</template>
