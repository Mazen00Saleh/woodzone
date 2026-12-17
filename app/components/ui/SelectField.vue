<script setup lang="ts">
// A styled replacement for the browser's native <select>: same behaviour, keyboard support and screen-reader
// roles (combobox + listbox), but with our own glass panel and chevron.
type Option = { value: string; label: string }
const props = defineProps<{ id: string; options: Option[]; emptyLabel: string }>()
const model = defineModel<string>({ default: '' })

const all = computed<Option[]>(() => [{ value: '', label: props.emptyLabel }, ...props.options])
const open = ref(false)
const active = ref(0)
const root = ref<HTMLElement>()
const list = ref<HTMLElement>()
const dropUp = ref(false)

const selectedLabel = computed(() => props.options.find((o) => o.value === model.value)?.label)
const optionId = (i: number) => `${props.id}-opt-${i}`

function show() {
  const rect = root.value?.getBoundingClientRect()
  dropUp.value = !!rect && window.innerHeight - rect.bottom < 300 && rect.top > 300
  active.value = Math.max(0, all.value.findIndex((o) => o.value === model.value))
  open.value = true
  nextTick(() => list.value?.querySelector<HTMLElement>(`#${optionId(active.value)}`)?.scrollIntoView({ block: 'nearest' }))
}
const hide = () => (open.value = false)
function choose(i: number) {
  model.value = all.value[i]!.value
  hide()
}
function move(delta: number) {
  active.value = (active.value + delta + all.value.length) % all.value.length
  nextTick(() => list.value?.querySelector<HTMLElement>(`#${optionId(active.value)}`)?.scrollIntoView({ block: 'nearest' }))
}

function onKeydown(e: KeyboardEvent) {
  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      show()
    }
    return
  }
  switch (e.key) {
    case 'ArrowDown': e.preventDefault(); move(1); break
    case 'ArrowUp': e.preventDefault(); move(-1); break
    case 'Home': e.preventDefault(); active.value = 0; break
    case 'End': e.preventDefault(); active.value = all.value.length - 1; break
    case 'Enter':
    case ' ': e.preventDefault(); choose(active.value); break
    case 'Escape': e.preventDefault(); hide(); break
    case 'Tab': hide(); break
  }
}

// Close when clicking or tapping anywhere else
onMounted(() => {
  const onDown = (e: PointerEvent) => {
    if (open.value && root.value && !root.value.contains(e.target as Node)) hide()
  }
  document.addEventListener('pointerdown', onDown)
  onBeforeUnmount(() => document.removeEventListener('pointerdown', onDown))
})
</script>

<template>
  <div ref="root" class="relative">
    <button
      :id="id"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="open ? optionId(active) : undefined"
      class="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/55 px-4 py-3 text-left text-ink shadow-[inset_0_1px_2px_rgb(29_43_69/0.06)] backdrop-blur transition-colors duration-300 hover:bg-white/70 focus:border-dusk focus:bg-white/80 focus:outline-none"
      @click="open ? hide() : show()"
      @keydown="onKeydown"
    >
      <span :class="selectedLabel ? '' : 'text-ink/45'">{{ selectedLabel ?? emptyLabel }}</span>
      <svg
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="shrink-0 text-ink/55 transition-transform duration-500 ease-out-expo"
        :class="{ 'rotate-180': open }"
        aria-hidden="true"
      >
        <path d="M5 8l5 5 5-5" />
      </svg>
    </button>

    <Transition
      enter-active-class="transition duration-300 ease-out-expo"
      leave-active-class="transition duration-150 ease-in"
      :enter-from-class="dropUp ? 'opacity-0 translate-y-2 scale-95' : 'opacity-0 -translate-y-2 scale-95'"
      :leave-to-class="'opacity-0 scale-95'"
    >
      <ul
        v-if="open"
        :id="`${id}-list`"
        ref="list"
        role="listbox"
        data-lenis-prevent
        class="glass-strong absolute left-0 right-0 z-30 max-h-64 overflow-auto rounded-3xl p-1.5"
        :class="dropUp ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top'"
      >
        <li
          v-for="(o, i) in all"
          :id="optionId(i)"
          :key="o.value || 'none'"
          role="option"
          :aria-selected="o.value === model"
          class="flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] transition-colors duration-200"
          :class="[i === active ? 'bg-dusk/10 text-ink' : 'text-ink/80', o.value === '' ? 'text-ink/55' : '']"
          @pointerenter="active = i"
          @click="choose(i)"
        >
          <span>{{ o.label }}</span>
          <svg v-if="o.value === model && o.value !== ''" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-dusk" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg>
        </li>
      </ul>
    </Transition>
  </div>
</template>
