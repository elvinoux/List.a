<script setup>
defineProps({ variant: { type: String, default: 'primary' }, size: { type: String, default: 'lg' }, type: { type: String, default: 'button' }, disabled: Boolean, block: Boolean })
</script>

<template>
  <button :type="type" :disabled="disabled"
    :class="[
      'inline-flex items-center justify-center font-bold transition active:scale-[.98] disabled:opacity-45 disabled:active:scale-100',
      size === 'lg' ? 'min-h-[60px] rounded-md px-6 text-lg' : 'min-h-11 rounded-sm px-3.5 text-sm',
      variant === 'primary' && 'bg-go text-white',
      variant === 'danger' && 'bg-danger text-white',
      variant === 'secondary' && 'border-2 border-line bg-surface text-ink',
      block && 'w-full'
    ]">
    <slot />
  </button>
</template>
