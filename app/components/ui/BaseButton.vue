<script setup lang="ts">
const NuxtLink = resolveComponent('NuxtLink')

// primary: solid dusk (main action) · outline: frosted glass on light · light: frosted glass over photos and dark gradients
withDefaults(defineProps<{ to?: string; variant?: 'primary' | 'outline' | 'light' }>(), { variant: 'primary' })
</script>

<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    class="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium transition-all duration-500 ease-out-expo hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]"
    :class="{
      'bg-gradient-to-b from-dusk to-dusk-deep text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_30px_-12px_rgb(16_26_46/0.7)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_16px_36px_-12px_rgb(16_26_46/0.8)]': variant === 'primary',
      'glass text-ink hover:bg-white/80': variant === 'outline',
      'glass-dark text-white hover:bg-white/25': variant === 'light'
    }"
  >
    <slot />
  </component>
</template>
