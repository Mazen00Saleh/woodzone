<script setup lang="ts">
const props = defineProps<{ label: string; hint: string; used: number; limit: number; format: (n: number) => string }>()

const WARN = 0.8
const BLOCK = 0.95
const fraction = computed(() => Math.min(1, props.used / props.limit))
const state = computed<'ok' | 'warn' | 'full'>(() => (fraction.value >= BLOCK ? 'full' : fraction.value >= WARN ? 'warn' : 'ok'))
const colors = { ok: 'bg-emerald-600', warn: 'bg-amber-500', full: 'bg-red-600' }
</script>

<template>
  <div class="rounded-xl border border-stone bg-white p-5">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="font-semibold">{{ label }}</h2>
      <p class="text-sm tabular-nums text-charcoal/70">{{ format(used) }} of {{ format(limit) }} free</p>
    </div>
    <div
      class="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-light"
      role="progressbar"
      :aria-label="label"
      :aria-valuenow="Math.round(fraction * 100)"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="h-full rounded-full transition-[width] duration-500" :class="colors[state]" :style="{ width: `${Math.max(fraction * 100, used > 0 ? 1 : 0)}%` }" />
    </div>
    <p class="mt-2 text-xs" :class="state === 'ok' ? 'text-charcoal/50' : state === 'warn' ? 'text-amber-800' : 'text-red-700'">
      {{ (fraction * 100).toFixed(fraction < 0.1 ? 2 : 1) }}% used.
      <template v-if="state === 'warn'">Getting close to the free allowance.</template>
      <template v-else-if="state === 'full'">Uploads are paused to stay within the free allowance.</template>
      <template v-else>{{ hint }}</template>
    </p>
  </div>
</template>
