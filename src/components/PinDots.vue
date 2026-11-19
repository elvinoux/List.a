<script setup>
defineProps({ count: { type: Number, default: 0 }, error: Boolean })
</script>

<template>
  <div class="flex justify-center gap-4" aria-live="polite" :aria-label="`${count} of 4 digits`">
    <i v-for="i in 4" :key="i" :class="['size-[18px] rounded-full border-[3px]', error ? 'border-danger' : 'border-ink', i <= count && !error && 'bg-ink']" />
  </div>
</template>
