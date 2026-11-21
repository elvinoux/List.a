<script setup>
import { t } from '../lib/i18n'
const emit = defineEmits(['key'])
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del']
</script>

<template>
  <div class="grid w-full max-w-[272px] grid-cols-3 gap-3">
    <template v-for="(k, i) in keys" :key="i">
      <span v-if="!k" />
      <button v-else type="button" :aria-label="k === 'del' ? t('pin.delete') : k" @click="emit('key', k)"
        class="money flex h-14 items-center justify-center rounded-md bg-key text-2xl text-ink shadow-[0_2px_0_var(--color-key-shadow)] transition-transform duration-100 active:translate-y-0.5 active:shadow-none">
        <svg v-if="k === 'del'" width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 1.5h16a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H9L1.5 10z" /><path d="M13 6l8 8M21 6l-8 8" />
        </svg>
        <template v-else>{{ k }}</template>
      </button>
    </template>
  </div>
</template>
