<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
const props = defineProps({ label: String })
const emit = defineEmits(['close'])
const onKey = e => { if (e.key === 'Escape') emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="fixed inset-0 z-20 flex items-end justify-center bg-black/45" @click.self="emit('close')">
    <div role="dialog" aria-modal="true" :aria-label="label"
      class="max-h-[92vh] w-full max-w-[480px] overflow-auto rounded-t-xl bg-page px-4 pt-5 pb-[calc(18px+env(safe-area-inset-bottom,0px))] motion-safe:animate-[up_.18s_ease-out]">
      <slot />
    </div>
  </div>
</template>

<style>
@keyframes up { from { transform: translateY(40px); opacity: .5 } }
</style>
