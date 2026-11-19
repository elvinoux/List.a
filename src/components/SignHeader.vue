<script setup>
defineProps({ mode: { type: String, default: 'sell' }, label: String, name: String, sub: String, amount: [String, Number] })
</script>

<template>
  <header :class="['flex items-end justify-between gap-3 border-b-[6px] px-4 pt-[calc(14px+env(safe-area-inset-top,0px))] pb-4',
    mode === 'restock' ? 'border-restock-edge bg-restock text-white' : 'border-sign-edge bg-sign text-ink']">
    <div class="min-w-0">
      <small class="block text-sm font-semibold opacity-85">{{ label }}<slot name="label" /></small>
      <div class="money truncate text-[22px] leading-tight">{{ name }}</div>
    </div>
    <div class="text-right">
      <small class="block text-sm font-semibold opacity-85">{{ sub }}</small>
      <div class="money whitespace-nowrap text-[clamp(34px,10vw,44px)]">{{ amount }}</div>
    </div>
  </header>
</template>
