<script setup lang="ts">
// Native <dialog> confirmation. Call open() from the parent via a template ref.
withDefaults(
  defineProps<{ title: string; message: string; confirmLabel?: string; busy?: boolean; danger?: boolean }>(),
  { confirmLabel: 'Confirm', danger: false }
)
const emit = defineEmits<{ confirm: [] }>()

const dialog = ref<HTMLDialogElement>()
defineExpose({
  open: () => dialog.value?.showModal(),
  close: () => dialog.value?.close()
})
</script>

<template>
  <dialog
    ref="dialog"
    class="admin-ui w-[min(92vw,26rem)] rounded-xl border border-stone bg-white p-0 text-charcoal shadow-xl backdrop:bg-charcoal/50"
    @cancel="(e) => busy && e.preventDefault()"
  >
    <div class="p-6">
      <h2 class="text-lg font-semibold">{{ title }}</h2>
      <p class="mt-2 text-sm leading-relaxed text-charcoal/70">{{ message }}</p>
      <div class="mt-6 flex justify-end gap-3">
        <button
          type="button"
          class="rounded-md border border-stone px-4 py-2 text-sm font-medium text-charcoal/80 hover:border-charcoal/30 disabled:opacity-60"
          :disabled="busy"
          @click="dialog?.close()"
        >
          Cancel
        </button>
        <button
          type="button"
          class="rounded-md px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          :class="danger ? 'bg-red-700 hover:bg-red-800' : 'bg-wood hover:bg-wood-light'"
          :disabled="busy"
          @click="emit('confirm')"
        >
          {{ busy ? 'Please wait…' : confirmLabel }}
        </button>
      </div>
    </div>
  </dialog>
</template>
