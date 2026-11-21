<script setup>
import { ref, computed } from 'vue'
import { session } from '../../lib/session'
import { sd, leftOf, pendingRemoval } from '../../lib/storeData'
import { LOW, newId } from '../../lib/format'
import { saveRestock, undoRestock, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import { t } from '../../lib/i18n'
import { restockDraft, clearDraft } from './restockState'
import ProductIcon from '../../components/ProductIcon.vue'
import Stepper from '../../components/Stepper.vue'
import AppButton from '../../components/AppButton.vue'
import AddItemSheet from '../../components/AddItemSheet.vue'
import RemoveItemSheet from '../../components/RemoveItemSheet.vue'

const busy = ref(false), adding = ref(false), removing = ref(null)
let restockId = newId()
// Low stock first: what's running out is usually what was just bought.
const shown = computed(() => [...sd.items]
  .sort((a, b) => (leftOf(a.id) <= LOW ? 0 : 1) - (leftOf(b.id) <= LOW ? 0 : 1) || a.name.localeCompare(b.name)))
const lines = computed(() => Object.entries(restockDraft).filter(([, n]) => n > 0).map(([itemId, qty]) => ({ itemId, qty })))
const isLow = it => leftOf(it.id) <= LOW
const set = (id, v) => { if (v > 0) restockDraft[id] = v; else delete restockDraft[id] }

async function save() {
  if (busy.value || !lines.value.length) return
  busy.value = true
  const payload = { restockId, storeId: session.user.uid, lines: lines.value }
  try {
    await saveRestock(payload)
    const pieces = payload.lines.reduce((a, l) => a + l.qty, 0)
    clearDraft(); restockId = newId(); window.scrollTo(0, 0)
    showToast(t('restock.saved', { items: payload.lines.length, pieces }), {
      undo: async () => { try { await undoRestock(payload); showToast(t('restock.undone')) } catch (e) { showToast(saveErrorText(e), { error: true }) } }
    })
  } catch (e) { showToast(saveErrorText(e), { error: true }) } // same restockId on retry
  finally { busy.value = false }
}
</script>

<template>
  <section :class="lines.length ? 'pb-[230px]' : 'pb-[96px]'">
    <div class="px-4 pt-4 pb-1">
      <h1 class="money text-[26px]">{{ t('restock.title') }}</h1>
      <p class="mt-1.5 text-mute">{{ t('restock.sub') }}</p>
    </div>
    <ul class="mt-2">
      <li v-for="it in shown" :key="it.id"
        :class="['flex flex-col gap-2 border-b border-line px-4 py-3', isLow(it) ? 'bg-danger-soft' : restockDraft[it.id] && 'bg-selected']">
        <div class="flex items-center gap-2.5">
          <ProductIcon :shape="it.shape" :color="it.color" :size="40" />
          <div class="min-w-0">
            <b class="block truncate">{{ it.name }}</b>
            <span :class="['text-sm font-semibold', isLow(it) ? 'text-danger' : 'text-mute']">{{ t('restock.onShelf', { n: leftOf(it.id) }) }}</span>
          </div>
        </div>
        <p v-if="isLow(it)" class="flex items-center gap-2 rounded-sm bg-danger px-3 py-2 text-sm font-bold text-white">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18h.01" /></svg>
          {{ t('restock.low') }}
        </p>
        <div class="flex items-center justify-between gap-2">
          <span v-if="pendingRemoval.has(it.id)" class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-warn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            {{ t('restock.removePending') }}
          </span>
          <button v-else type="button" @click="removing = it" :aria-label="`${t('restock.remove')} ${it.name}`"
            class="inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2 text-sm font-semibold text-mute transition active:scale-95">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
            {{ t('restock.remove') }}
          </button>
          <Stepper :model-value="restockDraft[it.id] || 0" @update:model-value="v => set(it.id, v)" size="sm" :quick="12" :label="it.name" />
        </div>
      </li>
    </ul>

    <div class="pointer-events-none fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-10">
      <div class="mx-auto flex max-w-[480px] flex-col items-end">
        <button type="button" @click="adding = true"
          class="pointer-events-auto mr-4 mb-4 inline-flex min-h-12 items-center gap-1.5 rounded-full bg-sign px-5 text-base font-bold text-ink shadow-[var(--shadow-float)] transition active:scale-[.97]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
          {{ t('restock.add') }}
        </button>
        <div v-if="lines.length" class="pointer-events-auto w-full border-t border-line bg-page/90 px-4 py-3 backdrop-blur-xl">
          <div class="flex flex-col gap-2">
            <AppButton block :disabled="busy" @click="save">{{ busy ? t('common.saving') : lines.length > 1 ? t('restock.save', { n: lines.length }) : t('restock.save1') }}</AppButton>
            <AppButton block variant="secondary" @click="clearDraft">{{ t('restock.clear') }}</AppButton>
          </div>
        </div>
      </div>
    </div>
    <AddItemSheet v-if="adding" :store-id="session.user.uid" @close="adding = false" />
    <RemoveItemSheet v-if="removing" :store-id="session.user.uid" :item="removing" @close="removing = null" />
  </section>
</template>
