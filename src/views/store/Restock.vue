<script setup>
import { ref, computed } from 'vue'
import { session } from '../../lib/session'
import { sd, leftOf } from '../../lib/storeData'
import { LOW, newId } from '../../lib/format'
import { saveRestock, undoRestock, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import { restockDraft, clearDraft } from './restockState'
import ProductIcon from '../../components/ProductIcon.vue'
import Stepper from '../../components/Stepper.vue'
import AppButton from '../../components/AppButton.vue'
import AddItemSheet from '../../components/AddItemSheet.vue'

const busy = ref(false), adding = ref(false)
let restockId = newId()
// Low stock first: what's running out is usually what was just bought.
const shown = computed(() => [...sd.items]
  .sort((a, b) => (leftOf(a.id) <= LOW ? 0 : 1) - (leftOf(b.id) <= LOW ? 0 : 1) || a.name.localeCompare(b.name)))
const lines = computed(() => Object.entries(restockDraft).filter(([, n]) => n > 0).map(([itemId, qty]) => ({ itemId, qty })))
const set = (id, v) => { if (v > 0) restockDraft[id] = v; else delete restockDraft[id] }

async function save() {
  if (busy.value || !lines.value.length) return
  busy.value = true
  const payload = { restockId, storeId: session.user.uid, lines: lines.value }
  try {
    await saveRestock(payload)
    const pieces = payload.lines.reduce((a, l) => a + l.qty, 0)
    clearDraft(); restockId = newId(); window.scrollTo(0, 0)
    showToast(`Restock saved: ${payload.lines.length} item${payload.lines.length > 1 ? 's' : ''}, ${pieces} pieces`, {
      undo: async () => { try { await undoRestock(payload); showToast('Restock undone.') } catch (e) { showToast(saveErrorText(e), { error: true }) } }
    })
  } catch (e) { showToast(saveErrorText(e), { error: true }) } // same restockId on retry
  finally { busy.value = false }
}
</script>

<template>
  <section :class="lines.length ? 'pb-[220px]' : 'pb-[150px]'">
    <div class="px-4 pt-4 pb-1">
      <h1 class="money text-[26px]">What did you buy?</h1>
      <p class="text-mute">Press + for each item you bought. Then save once at the bottom.</p>
    </div>
    <ul class="mt-2">
      <li v-for="it in shown" :key="it.id"
        :class="['flex flex-col gap-1.5 border-b border-line px-4 py-2.5', restockDraft[it.id] && 'bg-selected']">
        <div class="flex items-center gap-2.5">
          <ProductIcon :shape="it.shape" :color="it.color" :size="40" />
          <div class="min-w-0">
            <b class="block truncate">{{ it.name }}</b>
            <span :class="['text-sm font-semibold', leftOf(it.id) <= LOW ? 'text-danger' : 'text-mute']">On shelf now: {{ leftOf(it.id) }}</span>
          </div>
        </div>
        <div class="flex justify-end">
          <Stepper :model-value="restockDraft[it.id] || 0" @update:model-value="v => set(it.id, v)" size="sm" :quick="12" :label="it.name" />
        </div>
      </li>
    </ul>
    <div class="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom,0px))] z-10 border-t-2 border-line bg-page px-4 py-2.5">
      <div class="relative mx-auto flex max-w-[448px] flex-col gap-2">
        <button type="button" @click="adding = true"
          class="absolute bottom-full right-0 mb-5 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sign px-5 text-base font-bold text-ink shadow-[var(--shadow-float)] transition active:scale-[.97]">
          <span class="leading-none" aria-hidden="true">+</span>Add Item
        </button>
        <AppButton block :disabled="!lines.length || busy" @click="save">{{ busy ? 'Saving…' : lines.length ? `Save restock (${lines.length} item${lines.length > 1 ? 's' : ''})` : 'Save restock' }}</AppButton>
        <AppButton v-if="lines.length" block variant="secondary" @click="clearDraft">Clear</AppButton>
      </div>
    </div>
    <AddItemSheet v-if="adding" :store-id="session.user.uid" @close="adding = false" />
  </section>
</template>
