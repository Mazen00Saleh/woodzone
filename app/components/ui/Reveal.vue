<script setup lang="ts">
// Fade, rise and soft-focus pull as content scrolls into view. Content is visible on the server and without JS;
// it is only hidden after mount, and only when it starts below the fold.
const props = withDefaults(defineProps<{ delay?: number }>(), { delay: 0 })
const el = ref<HTMLElement>()
const hidden = ref(false)

onMounted(() => {
  const node = el.value
  if (!node) return
  if (node.getBoundingClientRect().top < window.innerHeight) return
  hidden.value = true
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        hidden.value = false
        io.disconnect()
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  )
  io.observe(node)
  onBeforeUnmount(() => io.disconnect())
})
</script>

<template>
  <div
    ref="el"
    class="transition-[opacity,transform,filter] duration-[1100ms] ease-out-expo"
    :class="hidden ? 'translate-y-10 opacity-0 blur-[10px]' : 'translate-y-0 opacity-100 blur-none'"
    :style="{ transitionDelay: `${props.delay}ms` }"
  >
    <slot />
  </div>
</template>
