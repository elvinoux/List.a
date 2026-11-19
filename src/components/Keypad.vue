<script setup>
const emit = defineEmits(['key'])
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del']
</script>

<template>
  <div class="grid w-full max-w-[320px] grid-cols-3 gap-3">
    <template v-for="(k, i) in keys" :key="i">
      <span v-if="!k" />
      <button v-else type="button" :aria-label="k === 'del' ? 'Delete' : k" @click="emit('key', k)"
        class="money flex h-[68px] items-center justify-center rounded-[18px] bg-key text-[30px] text-ink shadow-[0_3px_0_var(--color-key-shadow)] active:translate-y-0.5 active:shadow-[0_1px_0_var(--color-key-shadow)]">
        {{ k === 'del' ? '⌫' : k }}
      </button>
    </template>
  </div>
</template>
