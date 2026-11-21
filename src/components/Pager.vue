<script setup>
// Prev / Next for a long list. v-model is the page number, starting at 1.
const props = defineProps({ modelValue: { type: Number, default: 1 }, total: { type: Number, required: true }, label: { type: String, default: 'items' } })
const emit = defineEmits(['update:modelValue'])
const go = p => emit('update:modelValue', Math.min(props.total, Math.max(1, p)))
</script>

<template>
  <nav v-if="total > 1" :aria-label="`Pages of ${label}`" class="mt-3 flex items-center justify-between gap-2">
    <button type="button" :disabled="modelValue <= 1" @click="go(modelValue - 1)" aria-label="Previous page"
      class="inline-flex min-h-11 items-center gap-1 rounded-sm border border-line-strong bg-surface px-3 text-sm font-semibold transition active:scale-95 disabled:opacity-35">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
      Prev
    </button>
    <span class="text-sm font-semibold text-mute" aria-live="polite">Page {{ modelValue }} of {{ total }}</span>
    <button type="button" :disabled="modelValue >= total" @click="go(modelValue + 1)" aria-label="Next page"
      class="inline-flex min-h-11 items-center gap-1 rounded-sm border border-line-strong bg-surface px-3 text-sm font-semibold transition active:scale-95 disabled:opacity-35">
      Next
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
    </button>
  </nav>
</template>
