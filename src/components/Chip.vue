<script setup>
defineProps({ selected: Boolean })
</script>

<template>
  <button type="button" :aria-pressed="selected"
    :class="['min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors duration-150',
      selected ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink']">
    <slot />
  </button>
</template>
