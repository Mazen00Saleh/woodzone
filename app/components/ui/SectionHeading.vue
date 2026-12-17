<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; light?: boolean }>()
</script>

<template>
  <div>
    <p v-if="eyebrow" class="eyebrow mb-3" :class="{ '!text-white/60': light }">{{ eyebrow }}</p>
    <h2 class="max-w-2xl text-4xl leading-[1.05] sm:text-5xl" :class="{ '!text-white': light }">{{ title }}</h2>
  </div>
</template>
