<script setup>
const props = defineProps({ modelValue: { type: Number, default: 0 }, min: { type: Number, default: 0 }, size: { type: String, default: 'lg' }, quick: { type: Number, default: 0 }, label: { type: String, default: '' } })
import { t } from '../lib/i18n'
const emit = defineEmits(['update:modelValue'])
const set = v => emit('update:modelValue', Math.max(props.min, Math.min(9999, v)))
</script>

<template>
  <div :class="['flex items-center', size === 'lg' ? 'gap-3.5' : 'gap-2']">
    <!-- Icons are SVG, not text, so − and + sit exactly in the middle of the button in any font. -->
    <button type="button" :aria-label="t('step.less', { name: label })" :disabled="modelValue <= min" @click="set(modelValue - 1)"
      :class="['flex items-center justify-center border border-line-strong bg-surface shadow-[0_1px_2px_rgb(23_21_15/.05)] transition active:scale-95 disabled:opacity-35', size === 'lg' ? 'size-[72px] rounded-full' : 'size-12 rounded-sm']">
      <svg :width="size === 'lg' ? 28 : 20" :height="size === 'lg' ? 28 : 20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
    </button>
    <span aria-live="polite" :class="['money text-center', size === 'lg' ? 'min-w-16 text-[56px]' : 'min-w-10 text-[26px]']">{{ modelValue }}</span>
    <button type="button" :aria-label="t('step.more', { name: label })" @click="set(modelValue + 1)"
      :class="['flex items-center justify-center border border-line-strong bg-surface shadow-[0_1px_2px_rgb(23_21_15/.05)] transition active:scale-95', size === 'lg' ? 'size-[72px] rounded-full' : 'size-12 rounded-sm']">
      <svg :width="size === 'lg' ? 28 : 20" :height="size === 'lg' ? 28 : 20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
    </button>
    <button v-if="quick" type="button" :aria-label="t('step.quick', { n: quick, name: label })" @click="set(modelValue + quick)"
      class="flex h-12 items-center justify-center rounded-xl bg-sign-soft px-3.5 font-display text-base font-bold leading-none transition active:scale-95">+{{ quick }}</button>
  </div>
</template>
