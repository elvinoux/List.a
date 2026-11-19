<script setup>
import { ref, computed } from 'vue'
import { sd } from '../../lib/storeData'
import { peso, time } from '../../lib/format'
import { voidSale, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import ProductIcon from '../../components/ProductIcon.vue'
import AppButton from '../../components/AppButton.vue'

const asking = ref(null), busy = ref(false)
const itemOf = id => sd.items.find(i => i.id === id) || { shape: 'pack', color: '#8a8170' }
const okCount = computed(() => sd.sales.filter(s => !s.void).length)
async function doVoid(s) {
  busy.value = true
  try { await voidSale(s.id); asking.value = null; showToast(`Voided: ${s.itemName} × ${s.qty}`) }
  catch (e) { showToast(saveErrorText(e), { error: true }) }
  finally { busy.value = false }
}
</script>

<template>
  <section class="px-4 pt-4">
    <h1 class="money text-[26px]">Today’s list</h1>
    <p class="text-mute">{{ okCount }} sales. Wrong entry? Tap Void. The owner sees every void.</p>
    <p v-if="!sd.sales.length" class="py-8 text-center text-mute">No sales yet today. Go to Sell to add one.</p>
    <ul class="mt-2">
      <li v-for="s in sd.sales" :key="s.id" class="flex flex-col gap-1.5 border-b border-line py-2.5">
        <div class="flex items-center gap-2.5">
          <ProductIcon :shape="itemOf(s.itemId).shape" :color="itemOf(s.itemId).color" :size="36" />
          <div class="min-w-0 flex-1">
            <b :class="['block truncate', s.void && 'line-through opacity-60']">{{ s.itemName }} × {{ s.qty }}</b>
            <span class="text-sm text-mute">{{ time(s.at?.toDate()) }}</span>
          </div>
          <span :class="['money text-xl', s.void && 'line-through opacity-60']">{{ peso(s.qty * s.price) }}</span>
        </div>
        <div class="flex items-center justify-end gap-2">
          <span v-if="s.void" class="text-sm font-bold text-danger">Voided {{ time(s.voidAt?.toDate()) }}</span>
          <template v-else-if="asking === s.id">
            <span class="font-bold">Void this sale?</span>
            <AppButton size="sm" variant="secondary" @click="asking = null">Keep</AppButton>
            <AppButton size="sm" variant="danger" :disabled="busy" @click="doVoid(s)">Void</AppButton>
          </template>
          <AppButton v-else size="sm" variant="secondary" @click="asking = s.id">Void</AppButton>
        </div>
      </li>
    </ul>
  </section>
</template>
