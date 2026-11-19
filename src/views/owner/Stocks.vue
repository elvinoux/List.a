<script setup>
import { ref, computed, reactive } from 'vue'
import { od, approvedStores } from '../../lib/ownerData'
import { peso, LOW } from '../../lib/format'
import { setItemPrice, setApproved, saveErrorText } from '../../lib/data'
import { logOut } from '../../lib/session'
import { showToast } from '../../lib/toast'
import Card from '../../components/Card.vue'
import Chip from '../../components/Chip.vue'
import AppButton from '../../components/AppButton.vue'

// ---- Stock check (counts stay on this screen only)
const cs = ref(null)
const checkStore = computed(() => cs.value || approvedStores.value[0]?.id)
const counts = reactive({})
const rows = computed(() => od.items.filter(i => od.stock[checkStore.value]?.[i.id] !== undefined).map(i => {
  const app = od.stock[checkStore.value][i.id]; const c = counts[checkStore.value + i.id]
  const gap = c === undefined || c === '' ? null : Number(c) - app
  return { i, app, key: checkStore.value + i.id, gap }
}))
const missing = computed(() => rows.value.reduce((n, r) => n + (r.gap < 0 ? -r.gap * (r.i.price || 0) : 0), 0))

// ---- Prices
const priced = computed(() => od.items.filter(i => i.price != null))
const margin = i => (i.price && i.cost != null ? Math.round((i.price - i.cost) / i.price * 100) : null)
async function savePrice(i, field, raw) {
  const v = raw === '' ? null : Number(raw)
  if (field === 'price' && !(v > 0)) return showToast('Price must be more than 0.', { error: true })
  if (v !== null && Number.isNaN(v)) return
  try { await setItemPrice(i.id, { price: field === 'price' ? v : i.price, cost: field === 'cost' ? v : i.cost ?? null }); showToast(`${i.name} updated`) }
  catch (e) { showToast(saveErrorText(e), { error: true }) }
}

// ---- Phones
const confirmOut = ref(null)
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
        <thead><tr class="border-b-2 border-line text-left text-mute"><th class="py-1.5 font-semibold">Item</th><th class="text-right font-semibold">App says</th><th class="text-right font-semibold">Counted</th><th class="text-right font-semibold">Gap</th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.key" class="border-b border-line">
            <td class="py-1.5">{{ r.i.name }}</td>
            <td class="text-right tabular-nums">{{ r.app }}</td>
            <td class="text-right"><input :id="`cnt-${r.key}`" v-model="counts[r.key]" inputmode="numeric" :aria-label="`Counted ${r.i.name}`" class="min-h-11 w-16 rounded-sm border-2 border-line bg-page text-center text-base" /></td>
            <td :class="['text-right tabular-nums', r.gap < 0 && 'font-bold text-danger']">{{ r.gap === null ? '' : r.gap > 0 ? '+' + r.gap : r.gap }}</td>
          </tr>
        </tbody>
      </table>
      <div class="mt-2.5 flex justify-between font-bold"><span>Missing value</span><span :class="missing && 'text-danger'">{{ peso(missing) }}</span></div>
    </Card>

    <h2 class="money mt-1 text-xl">Prices and margin</h2>
    <p class="text-mute">Your cost is what you pay for one piece. Changes apply to new sales only. Red margin = under 15%.</p>
    <Card>
      <table class="w-full text-sm">
        <thead><tr class="border-b-2 border-line text-left text-mute"><th class="py-1.5 font-semibold">Item</th><th class="text-right font-semibold">Cost ₱</th><th class="text-right font-semibold">Price ₱</th><th class="text-right font-semibold">Margin</th></tr></thead>
        <tbody>
          <tr v-for="i in priced" :key="i.id" class="border-b border-line">
            <td class="py-1.5">{{ i.name }}</td>
            <td class="text-right"><input :id="`pc-${i.id}`" :value="i.cost ?? ''" inputmode="decimal" :aria-label="`Cost of ${i.name}`" @change="savePrice(i, 'cost', $event.target.value)" class="min-h-11 w-16 rounded-sm border-2 border-line bg-page text-center text-base" /></td>
            <td class="text-right"><input :id="`pp-${i.id}`" :value="i.price" inputmode="decimal" :aria-label="`Price of ${i.name}`" @change="savePrice(i, 'price', $event.target.value)" class="min-h-11 w-16 rounded-sm border-2 border-line bg-page text-center text-base" /></td>
            <td :class="['text-right tabular-nums', margin(i) !== null && margin(i) < 15 && 'font-bold text-danger']">{{ margin(i) === null ? '–' : margin(i) + '%' }}</td>
          </tr>
        </tbody>
      </table>
    </Card>

    <h2 class="money mt-1 text-xl">Store phones</h2>
    <p class="text-mute">Lost a phone, or a store keeper left? Log the phone out. It needs your approval again before it can sell.</p>
    <Card v-for="s in od.stores" :key="s.id" :class="!s.approved && 'border-dashed !border-warn'">
      <div class="flex items-center justify-between"><h3 class="money text-xl">{{ s.name }}</h3>
        <span :class="['text-sm font-bold', s.approved ? 'text-go' : 'text-warn']">{{ s.approved ? 'Logged in' : 'Waiting for you' }}</span></div>
      <p class="text-sm text-mute">{{ s.email }} · since {{ since(s) }}{{ s.pinHash ? '' : ' · no PIN yet' }}</p>
      <div class="mt-2.5 flex items-center justify-end gap-2">
        <template v-if="s.approved">
          <template v-if="confirmOut === s.id"><span class="font-bold">Log out {{ s.name }}?</span><AppButton size="sm" variant="secondary" @click="confirmOut = null">Keep</AppButton><AppButton size="sm" variant="danger" @click="approve(s, false)">Log out</AppButton></template>
          <AppButton v-else size="sm" variant="secondary" @click="confirmOut = s.id">Log out this phone</AppButton>
        </template>
        <AppButton v-else size="sm" @click="approve(s, true)">Approve</AppButton>
      </div>
    </Card>

    <AppButton block variant="secondary" class="mt-2" @click="logOut">Log out of owner view</AppButton>
  </main>
</template>
