<script setup>
defineProps({ selected: Boolean })
</script>

<template>
  <button type="button" :aria-pressed="selected"
    :class="['min-h-11 shrink-0 rounded-full border-2 px-4 text-sm font-semibold', selected ? 'border-ink bg-ink text-page' : 'border-line bg-page text-ink']">
    <slot />
  </button>
</template>
