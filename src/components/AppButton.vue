<script setup>
defineProps({ variant: { type: String, default: 'primary' }, size: { type: String, default: 'lg' }, type: { type: String, default: 'button' }, disabled: Boolean, block: Boolean })
</script>

<template>
  <button :type="type" :disabled="disabled"
    :class="[
      'inline-flex items-center justify-center gap-2 font-bold tracking-[-0.005em] transition duration-150 active:scale-[.98] disabled:opacity-40 disabled:active:scale-100',
      size === 'lg' ? 'min-h-14 rounded-md px-6 text-[17px]' : 'min-h-11 rounded-sm px-4 text-sm',
      variant === 'primary' && 'bg-ink text-white shadow-[0_1px_2px_rgb(23_21_15/.2)]',
      variant === 'danger' && 'bg-danger text-white shadow-[0_1px_2px_rgb(23_21_15/.2)]',
      variant === 'secondary' && 'border border-line-strong bg-surface text-ink shadow-[0_1px_2px_rgb(23_21_15/.05)]',
      block && 'w-full'
    ]">
    <slot />
  </button>
</template>
