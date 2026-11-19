<script setup>
import ProductIcon from './ProductIcon.vue'
import { peso, LOW } from '../lib/format'
const props = defineProps({ item: Object, left: { type: Number, default: 0 } })
defineEmits(['pick'])
</script>

<template>
  <div v-if="item.price == null" class="flex min-h-[160px] flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-dashed border-line bg-surface p-2 text-center opacity-60">
    <ProductIcon :shape="item.shape" :color="item.color" />
    <span class="text-[15px] font-bold leading-tight">{{ item.name }}</span>
    <span class="text-sm font-semibold text-mute">Waiting for price</span>
    <span class="text-sm font-semibold text-mute">{{ left }} left</span>
  </div>
  <button v-else type="button" @click="$emit('pick', item)" :aria-label="`${item.name}, ${peso(item.price)}, ${left} left`"
    class="flex min-h-[160px] flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-line bg-surface p-2 text-center active:scale-[.97]">
    <ProductIcon :shape="item.shape" :color="item.color" />
    <span class="text-[15px] font-bold leading-tight">{{ item.name }}</span>
    <span class="money text-[22px]">{{ peso(item.price) }}</span>
    <span :class="['text-sm font-semibold', left <= LOW ? 'text-danger' : 'text-mute']">{{ left }} left</span>
  </button>
</template>
