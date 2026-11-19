<script setup>
const props = defineProps({ modelValue: { type: Number, default: 0 }, min: { type: Number, default: 0 }, size: { type: String, default: 'lg' }, quick: { type: Number, default: 0 }, label: { type: String, default: '' } })
const emit = defineEmits(['update:modelValue'])
const set = v => emit('update:modelValue', Math.max(props.min, Math.min(9999, v)))
</script>

<template>
  <div :class="['flex items-center', size === 'lg' ? 'gap-3.5' : 'gap-2']">
    <button type="button" :aria-label="`Less ${label}`" :disabled="modelValue <= min" @click="set(modelValue - 1)"
      :class="['flex items-center justify-center border border-line-strong bg-surface font-display font-bold shadow-[0_1px_2px_rgb(23_21_15/.05)] transition active:scale-95 disabled:opacity-35', size === 'lg' ? 'size-[72px] rounded-full text-4xl' : 'size-12 rounded-sm text-2xl']">−</button>
    <span aria-live="polite" :class="['money text-center', size === 'lg' ? 'min-w-16 text-[56px]' : 'min-w-10 text-[26px]']">{{ modelValue }}</span>
    <button type="button" :aria-label="`One more ${label}`" @click="set(modelValue + 1)"
      :class="['flex items-center justify-center border border-line-strong bg-surface font-display font-bold shadow-[0_1px_2px_rgb(23_21_15/.05)] transition active:scale-95', size === 'lg' ? 'size-[72px] rounded-full text-4xl' : 'size-12 rounded-sm text-2xl']">+</button>
    <button v-if="quick" type="button" :aria-label="`${quick} more ${label}`" @click="set(modelValue + quick)"
      class="flex h-12 items-center justify-center rounded-xl bg-sign-soft px-3.5 font-display text-base font-bold transition active:scale-95">+{{ quick }}</button>
  </div>
</template>
