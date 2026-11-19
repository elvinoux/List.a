<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { toast, hideToast } from '../lib/toast'
const route = useRoute()
// Sit above whatever is pinned at the bottom: tabs, the Sell pill, or the Restock save bar.
const bottom = computed(() => route.path === '/restock' ? 'bottom-[210px]' : route.path === '/sell' ? 'bottom-[150px]' : 'bottom-[88px]')
const undo = async () => { const fn = toast.undo; hideToast(); await fn?.() }
</script>

<template>
  <div v-if="toast.msg" role="status"
    :class="['fixed left-1/2 z-30 flex w-[min(440px,calc(100%-32px))] -translate-x-1/2 items-center gap-3 rounded-md py-2 pr-2 pl-4 font-semibold shadow-[var(--shadow-float)] motion-safe:animate-[toast-in_.24s_cubic-bezier(.2,.8,.2,1)]',
      toast.error ? 'bg-danger text-white' : 'bg-ink text-white', bottom]">
    <span class="min-h-11 flex-1 content-center">{{ toast.msg }}</span>
    <button v-if="toast.undo" type="button" @click="undo" class="min-h-11 rounded-sm bg-sign px-4 font-bold text-ink">Undo</button>
  </div>
</template>

<style>
@keyframes toast-in { from { translate: 0 16px; opacity: 0 } }
</style>
