<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { od, approvedStores } from '../../lib/ownerData'
import { peso, LOW, TARGET_MARGIN, marginPct, marginLevel, pct1 } from '../../lib/format'
import { setItemPrice, setApproved, renameStore, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import Card from '../../components/Card.vue'
import Chip from '../../components/Chip.vue'
import AppButton from '../../components/AppButton.vue'
import Pager from '../../components/Pager.vue'

// ---- Stock check (counts stay on this screen only)
const cs = ref(null)
const checkStore = computed(() => cs.value || approvedStores.value[0]?.id)
const counts = reactive({})
const rows = computed(() => od.items.filter(i => od.stock[checkStore.value]?.[i.id] !== undefined).map(i => {
  const app = od.stock[checkStore.value][i.id]; const c = counts[checkStore.value + i.id]
  const gap = c === undefined || c === '' ? null : Number(c) - app
  return { i, app, key: checkStore.value + i.id, gap }
}))
// 8 items a page. Typed counts live in `counts`, so they stay when you change page.
const PER = 8
const page = ref(1)
const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / PER)))
const pageRows = computed(() => rows.value.slice((page.value - 1) * PER, page.value * PER))
watch(checkStore, () => (page.value = 1))
watch(pages, n => { if (page.value > n) page.value = n })
const missing = computed(() => rows.value.reduce((n, r) => n + (r.gap < 0 ? -r.gap * (r.i.price || 0) : 0), 0))

// ---- Prices
const priced = computed(() => od.items.filter(i => i.price != null))
const pPage = ref(1)
const pPages = computed(() => Math.max(1, Math.ceil(priced.value.length / PER)))
const pagePriced = computed(() => priced.value.slice((pPage.value - 1) * PER, pPage.value * PER))
watch(pPages, n => { if (pPage.value > n) pPage.value = n })
const margin = i => marginPct(i.price, i.cost)
async function savePrice(i, field, raw) {
  const v = raw === '' ? null : Number(raw)
  if (field === 'price' && !(v > 0)) return showToast('Price must be more than 0.', { error: true })
  if (v !== null && Number.isNaN(v)) return
  try { await setItemPrice(i.id, { price: field === 'price' ? v : i.price, cost: field === 'cost' ? v : i.cost ?? null }); showToast(`${i.name} updated`) }
  catch (e) { showToast(saveErrorText(e), { error: true }) }
}

// ---- Phones
const confirmOut = ref(null)
// Rename a store (e.g. it was set up with the email as its name)
const renaming = ref(null), newName = ref(''), savingName = ref(false)
const nameLooksLikeEmail = computed(() => /@|\.(com|net|org|ph)\b/i.test(newName.value))
const newNameOk = computed(() => newName.value.trim().length >= 2 && !nameLooksLikeEmail.value)
const startRename = s => { renaming.value = s.id; newName.value = /@/.test(s.name) ? '' : s.name }
async function saveName(s) {
  if (!newNameOk.value || savingName.value) return
  savingName.value = true
  try { await renameStore(s.id, newName.value); showToast(`Renamed to ${newName.value.trim()}.`); renaming.value = null }
  catch (e) { showToast(saveErrorText(e), { error: true }) }
  finally { savingName.value = false }
}
async function approve(s, yes) {
  try { await setApproved(s.id, yes); confirmOut.value = null; showToast(yes ? `${s.name} approved. The phone can sell now.` : `${s.name} logged out. It shows “Waiting for the owner” until you approve it again.`) }
  catch (e) { showToast(saveErrorText(e), { error: true }) }
}
const since = s => s.createdAt?.toDate().toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
</script>

<template>
  <main class="flex flex-col gap-3.5 px-4 pt-5">
    <h2 class="money text-xl">Stock check</h2>
    <p class="text-mute">When you visit, count the shelf and type it in. A gap means sales that were not logged, or stock that went missing.</p>
    <div class="flex gap-2"><Chip v-for="s in approvedStores" :key="s.id" :selected="checkStore === s.id" @click="cs = s.id">{{ s.name }}</Chip></div>
    <Card>
      <table class="w-full text-sm">
        <thead><tr class="border-b border-line text-left text-mute"><th class="py-1.5 font-semibold">Item</th><th class="text-right font-semibold">App says</th><th class="text-right font-semibold">Counted</th><th class="text-right font-semibold">Gap</th></tr></thead>
        <tbody>
          <tr v-for="r in pageRows" :key="r.key">
            <td class="py-1.5">{{ r.i.name }}</td>
            <td class="text-right tabular-nums">{{ r.app }}</td>
            <td class="text-right"><input :id="`cnt-${r.key}`" v-model="counts[r.key]" inputmode="numeric" :aria-label="`Counted ${r.i.name}`" class="min-h-11 w-16 field text-center text-base" /></td>
            <td :class="['text-right tabular-nums', r.gap < 0 && 'font-bold text-danger']">{{ r.gap === null ? '' : r.gap > 0 ? '+' + r.gap : r.gap }}</td>
          </tr>
        </tbody>
      </table>
      <Pager v-model="page" :total="pages" label="stock check" />
      <div class="mt-3 flex justify-between border-t border-line pt-3 font-bold"><span>Missing value</span><span :class="missing && 'text-danger'">{{ peso(missing) }}</span></div>
    </Card>

    <h2 class="money mt-1 text-xl">Prices and margin</h2>
    <p class="text-mute">Your cost is what you pay for one piece. Changes apply to new sales only. Healthy margin = {{ TARGET_MARGIN }}% or more.</p>
    <Card>
      <table class="w-full text-sm">
        <thead><tr class="border-b border-line text-left text-mute"><th class="py-1.5 font-semibold">Item</th><th class="text-right font-semibold">Cost ₱</th><th class="text-right font-semibold">Price ₱</th><th class="text-right font-semibold">Margin</th></tr></thead>
        <tbody>
          <tr v-for="i in pagePriced" :key="i.id">
            <td class="py-1.5">{{ i.name }}</td>
            <td class="text-right"><input :id="`pc-${i.id}`" :value="i.cost ?? ''" inputmode="decimal" :aria-label="`Cost of ${i.name}`" @change="savePrice(i, 'cost', $event.target.value)" class="min-h-11 w-16 field text-center text-base" /></td>
            <td class="text-right"><input :id="`pp-${i.id}`" :value="i.price" inputmode="decimal" :aria-label="`Price of ${i.name}`" @change="savePrice(i, 'price', $event.target.value)" class="min-h-11 w-16 field text-center text-base" /></td>
            <td :class="['text-right tabular-nums', { good: 'text-go', low: 'font-bold text-warn', loss: 'font-bold text-danger' }[marginLevel(margin(i))]]">{{ margin(i) === null ? '–' : pct1(margin(i)) }}</td>
          </tr>
        </tbody>
      </table>
      <Pager v-model="pPage" :total="pPages" label="prices" />
    </Card>

    <h2 class="money mt-1 text-xl">Store phones</h2>
    <p class="text-mute">Lost a phone, or a store keeper left? Log the phone out. It needs your approval again before it can sell.</p>
    <Card v-for="s in od.stores" :key="s.id" :class="!s.approved && 'border-dashed !border-warn'">
      <form v-if="renaming === s.id" class="flex flex-col gap-2" @submit.prevent="saveName(s)">
        <label :for="`rn-${s.id}`" class="text-sm font-semibold">Store name</label>
        <input :id="`rn-${s.id}`" v-model="newName" maxlength="60" autocomplete="off" class="field min-h-[52px] w-full px-4 text-[17px]" />
        <p v-if="nameLooksLikeEmail" class="text-sm font-semibold text-danger">That looks like an email. Type the store’s name.</p>
        <div class="flex justify-end gap-2">
          <AppButton size="sm" variant="secondary" @click="renaming = null">Cancel</AppButton>
          <AppButton size="sm" type="submit" :disabled="!newNameOk || savingName">{{ savingName ? 'Saving…' : 'Save name' }}</AppButton>
        </div>
      </form>
      <div v-else class="flex items-center justify-between gap-2"><h3 class="money min-w-0 truncate text-xl">{{ s.name }}</h3>
        <span :class="['shrink-0 text-sm font-bold', s.approved ? 'text-go' : 'text-warn']">{{ s.approved ? 'Logged in' : 'Waiting for you' }}</span></div>
      <p class="text-sm text-mute">{{ s.email }} · since {{ since(s) }}{{ s.pinHash ? '' : ' · no PIN yet' }}
        <button v-if="renaming !== s.id" type="button" @click="startRename(s)" class="ml-1 min-h-8 font-semibold text-ink underline underline-offset-2">Rename</button></p>
      <div class="mt-2.5 flex items-center justify-end gap-2">
        <template v-if="s.approved">
          <template v-if="confirmOut === s.id"><span class="font-bold">Log out {{ s.name }}?</span><AppButton size="sm" variant="secondary" @click="confirmOut = null">Keep</AppButton><AppButton size="sm" variant="danger" @click="approve(s, false)">Log out</AppButton></template>
          <AppButton v-else size="sm" variant="secondary" @click="confirmOut = s.id">Log out this phone</AppButton>
        </template>
        <AppButton v-else size="sm" @click="approve(s, true)">Approve</AppButton>
      </div>
    </Card>
  </main>
</template>
