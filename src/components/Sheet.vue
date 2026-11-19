<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
const props = defineProps({ label: String })
const emit = defineEmits(['close'])
const onKey = e => { if (e.key === 'Escape') emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="fixed inset-0 z-20 flex items-end justify-center bg-ink/40 backdrop-blur-[2px] motion-safe:animate-[sheet-fade_.18s_ease-out]" @click.self="emit('close')">
    <div role="dialog" aria-modal="true" :aria-label="label"
      class="max-h-[92vh] w-full max-w-[480px] overflow-auto rounded-t-xl bg-surface px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom,0px))] shadow-[var(--shadow-float)] motion-safe:animate-[sheet-up_.24s_cubic-bezier(.2,.8,.2,1)]">
      <div class="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" aria-hidden="true" />
      <slot />
    </div>
  </div>
</template>

<style>
@keyframes sheet-up { from { transform: translateY(48px); opacity: .6 } }
@keyframes sheet-fade { from { opacity: 0 } }
</style>
