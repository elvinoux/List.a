<script setup>
defineProps({ mode: { type: String, default: 'sell' }, label: String, name: String, sub: String, amount: [String, Number] })
</script>

<template>
  <header :class="['flex items-end justify-between gap-3 rounded-b-xl px-5 pt-[calc(16px+env(safe-area-inset-top,0px))] pb-5',
    mode === 'restock' ? 'bg-restock text-white' : 'bg-sign text-ink']">
    <div class="min-w-0">
      <small class="block text-xs font-semibold uppercase tracking-[0.06em] opacity-80">{{ label }}<slot name="label" /></small>
      <div class="money mt-1 truncate text-[22px]">{{ name }}</div>
    </div>
    <div class="text-right">
      <small class="block text-xs font-semibold uppercase tracking-[0.06em] opacity-80">{{ sub }}</small>
      <div class="money mt-1 whitespace-nowrap text-[clamp(32px,9.5vw,42px)]">{{ amount }}</div>
    </div>
  </header>
</template>
