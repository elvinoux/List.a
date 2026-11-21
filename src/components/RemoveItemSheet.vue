<script setup>
import { ref, computed } from 'vue'
import Sheet from './Sheet.vue'
import Chip from './Chip.vue'
import AppButton from './AppButton.vue'
import ProductIcon from './ProductIcon.vue'
import { requestRemoval, saveErrorText } from '../lib/data'
import { showToast } from '../lib/toast'
import { t } from '../lib/i18n'

// Store keeper asks the owner to remove an item. A reason is required; the owner decides.
const props = defineProps({ storeId: String, item: Object })
const emit = defineEmits(['close'])
const reason = ref(''), busy = ref(false), err = ref(''), tried = ref(false)
const quick = ['remove.r1', 'remove.r2', 'remove.r3', 'remove.r4']
const ok = computed(() => reason.value.trim().length >= 3)

async function send() {
  tried.value = true
  if (!ok.value || busy.value) return
  busy.value = true; err.value = ''
  try {
    await requestRemoval({ storeId: props.storeId, item: props.item, reason: reason.value })
    showToast(t('remove.sent', { name: props.item.name }))
    emit('close')
  } catch (e) { err.value = saveErrorText(e) } finally { busy.value = false }
}
</script>

<template>
  <Sheet :label="t('remove.title', { name: item.name })" @close="emit('close')">
    <div class="flex flex-col items-center gap-2 text-center">
      <ProductIcon :shape="item.shape" :color="item.color" :size="64" />
      <h2 class="money text-xl">{{ t('remove.title', { name: item.name }) }}</h2>
      <p class="text-sm text-mute">{{ t('remove.note') }}</p>
    </div>
    <form class="mt-4 flex flex-col gap-3" @submit.prevent="send">
      <p class="text-sm font-semibold">{{ t('remove.why') }}</p>
      <div class="flex flex-wrap gap-2">
        <Chip v-for="k in quick" :key="k" :selected="reason === t(k)" @click="reason = t(k)">{{ t(k) }}</Chip>
      </div>
      <label for="rm-reason" class="sr-only">{{ t('remove.why') }}</label>
      <textarea id="rm-reason" v-model="reason" rows="3" maxlength="500" :placeholder="t('remove.placeholder')"
        class="field block w-full resize-none px-4 py-3 text-[17px]" />
      <p v-if="tried && !ok" class="text-sm font-semibold text-danger">{{ t('remove.needReason') }}</p>
      <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
      <div class="grid grid-cols-[1fr_2fr] gap-2.5">
        <AppButton variant="secondary" @click="emit('close')">{{ t('common.cancel') }}</AppButton>
        <AppButton type="submit" variant="danger" :disabled="busy">{{ busy ? t('common.saving') : t('remove.send') }}</AppButton>
      </div>
    </form>
  </Sheet>
</template>
