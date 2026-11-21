<script setup>
import Chip from './Chip.vue'
import { KINDS } from '../lib/format'
import { t } from '../lib/i18n'
defineProps({ modelValue: String })
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="flex gap-2 overflow-x-auto px-4 pt-3 pb-1 [scrollbar-width:none]">
    <Chip v-for="c in ['All', ...KINDS]" :key="c" :selected="modelValue === c" @click="$emit('update:modelValue', c)">{{ t('cat.' + c) }}</Chip>
  </div>
</template>
