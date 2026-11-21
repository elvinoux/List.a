<script setup>
import ProductIcon from './ProductIcon.vue'
import { peso, LOW } from '../lib/format'
import { t } from '../lib/i18n'
const props = defineProps({ item: Object, left: { type: Number, default: 0 } })
defineEmits(['pick'])
</script>

<template>
  <div v-if="item.price == null" class="flex min-h-[160px] flex-col items-center justify-center gap-0.5 rounded-lg border border-dashed border-line-strong p-3 text-center opacity-70">
    <ProductIcon :shape="item.shape" :color="item.color" />
    <span class="mt-1 text-[15px] font-semibold leading-tight">{{ item.name }}</span>
    <span class="text-sm font-semibold text-mute">{{ t('tile.waitingPrice') }}</span>
    <span class="text-sm font-semibold text-mute">{{ t('common.left', { n: left }) }}</span>
  </div>
  <button v-else type="button" @click="$emit('pick', item)" :aria-label="`${item.name}, ${peso(item.price)}, ${left} left`"
    class="flex min-h-[160px] flex-col items-center justify-center gap-1 surface-card p-3 text-center transition duration-150 active:scale-[.97]">
    <ProductIcon :shape="item.shape" :color="item.color" />
    <span class="mt-1 text-[15px] font-semibold leading-tight">{{ item.name }}</span>
    <span class="money text-[21px]">{{ peso(item.price) }}</span>
    <span :class="['text-sm font-semibold', left <= LOW ? 'text-danger' : 'text-mute']">{{ t('common.left', { n: left }) }}</span>
  </button>
</template>
