<script setup>
import { ref, computed, reactive } from 'vue'
import { od, colorOf, storeName, approvedStores, sumTotals } from '../../lib/ownerData'
import { peso, time, dayKey, LOW } from '../../lib/format'
import { setItemPrice, hideItem, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import Card from '../../components/Card.vue'
import Chip from '../../components/Chip.vue'
import AppButton from '../../components/AppButton.vue'
import ProductIcon from '../../components/ProductIcon.vue'

const H = 3600e3
// ---- New items
const newItems = computed(() => od.items.filter(i => i.price == null))
const draft = reactive({})
const d = id => (draft[id] ||= { cost: '', price: '' })
async function setPrice(it) {
  const price = Number(d(it.id).price), cost = d(it.id).cost === '' ? null : Number(d(it.id).cost)
  if (!(price > 0)) return showToast('Type a price first.', { error: true })
  try { await setItemPrice(it.id, { price, cost }); showToast(`${it.name} is now ${peso(price)}. Stores can sell it.`) }
  catch (e) { showToast(saveErrorText(e), { error: true }) }
}
async function remove(it) { try { await hideItem(it.id); showToast(`${it.name} removed.`) } catch (e) { showToast(saveErrorText(e), { error: true }) } }

// ---- Stores today
const live = s => !s.void
const storeToday = computed(() => approvedStores.value.map(s => {
  const sales = od.todaySales.filter(x => x.storeId === s.id && live(x))
  const last = sales[0]?.at?.toDate()
  const total = sales.reduce((n, x) => n + x.qty * x.price, 0)
  const profit = sales.reduce((n, x) => n + (x.cost == null ? 0 : x.qty * (x.price - x.cost)), 0)
  const quietHours = last ? (Date.now() - last.getTime()) / H : null
  const h = new Date().getHours()
  return { ...s, total, profit, count: sales.length, last, flag: h >= 8 && h < 20 && (quietHours === null || quietHours >= 2), quietHours }
}))
const voids = computed(() => od.todaySales.filter(x => x.void))
const itemOf = id => od.items.find(i => i.id === id) || { shape: 'pack', color: '#8a8170' }

// ---- Running low
const lows = computed(() => {
  const out = []
  for (const s of approvedStores.value) for (const it of od.items) {
    const q = od.stock[s.id]?.[it.id]
    if (q !== undefined && q <= LOW) out.push({ s, it, q })
  }
  return out.sort((a, b) => a.q - b.q)
})

// ---- Last 7 days
const days7 = computed(() => [...Array(7)].map((_, i) => {
  const dt = new Date(); dt.setDate(dt.getDate() - (6 - i)); const k = dayKey(dt)
  return { k, label: i === 6 ? 'Today' : dt.toLocaleDateString('en-PH', { weekday: 'short', day: 'numeric' }),
    per: approvedStores.value.map(s => ({ id: s.id, v: sumTotals({ from: k, to: k, storeId: s.id }).sales })) }
}))
const max7 = computed(() => Math.max(1, ...days7.value.map(d => d.per.reduce((a, p) => a + p.v, 0))))

// ---- Monthly
const mOff = ref(0)
const monthStart = n => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() - n); return x }
const mName = n => monthStart(n).toLocaleDateString('en-PH', { month: 'long' })
const month = computed(() => {
  const s = monthStart(mOff.value), e = new Date(s.getFullYear(), s.getMonth() + 1, 0)
  const end = mOff.value ? e : new Date()
  const from = dayKey(s), to = dayKey(end), nDays = end.getDate()
  const all = sumTotals({ from, to })
  const ps = monthStart(mOff.value + 1)
  const pEnd = mOff.value ? new Date(ps.getFullYear(), ps.getMonth() + 1, 0) : new Date(ps.getFullYear(), ps.getMonth(), Math.min(nDays, new Date(ps.getFullYear(), ps.getMonth() + 1, 0).getDate()))
  const prev = sumTotals({ from: dayKey(ps), to: dayKey(pEnd) })
  const daily = [...Array(nDays)].map((_, i) => { const k = dayKey(new Date(s.getFullYear(), s.getMonth(), i + 1)); return approvedStores.value.map(st => ({ id: st.id, v: sumTotals({ from: k, to: k, storeId: st.id }).sales })) })
  const best = daily.reduce((b, d, i) => { const t = d.reduce((a, x) => a + x.v, 0); return t > b.t ? { i, t } : b }, { i: -1, t: 0 })
  return {
    from, to, nDays, all, profit: all.sales - all.cost,
    change: prev.sales ? Math.round((all.sales - prev.sales) / prev.sales * 100) : null,
    vsLabel: mOff.value ? mName(mOff.value + 1) : `same days in ${mName(1)}`,
    perStore: approvedStores.value.map(st => { const t = sumTotals({ from, to, storeId: st.id }); return { ...st, ...t, profit: t.sales - t.cost } }),
    daily, dmax: Math.max(1, ...daily.map(d => d.reduce((a, x) => a + x.v, 0))),
    best: best.i >= 0 ? new Date(s.getFullYear(), s.getMonth(), best.i + 1).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) : '–'
  }
})
const pct = (p, s) => (s ? Math.round(p / s * 100) + '%' : '–')
</script>

<template>
  <main class="flex flex-col gap-3.5 px-4 pt-5">
    <!-- New items -->
    <template v-if="newItems.length">
      <h2 class="money text-xl">New items need a price</h2>
      <p class="text-mute">Added by store keepers. They can’t sell these until you set a price.</p>
      <Card v-for="it in newItems" :key="it.id">
        <div class="flex items-center gap-2.5">
          <ProductIcon :shape="it.shape" :color="it.color" :size="36" />
          <div class="min-w-0"><b>{{ it.name }}</b><p class="text-sm text-mute">Added at {{ storeName(it.createdByStore) }}, {{ time(it.createdAt?.toDate()) }} · {{ od.stock[it.createdByStore]?.[it.id] ?? 0 }} on shelf</p></div>
        </div>
        <div class="mt-2.5 grid grid-cols-2 gap-2.5">
          <label :for="`nc-${it.id}`" class="font-bold">Your cost ₱<input :id="`nc-${it.id}`" v-model="d(it.id).cost" inputmode="decimal" class="mt-1 block min-h-[52px] w-full rounded-md border-2 border-line bg-page px-3 text-lg font-normal" /></label>
          <label :for="`np-${it.id}`" class="font-bold">Price ₱<input :id="`np-${it.id}`" v-model="d(it.id).price" inputmode="decimal" class="mt-1 block min-h-[52px] w-full rounded-md border-2 border-line bg-page px-3 text-lg font-normal" /></label>
        </div>
        <div class="mt-2.5 flex justify-end gap-2">
          <AppButton size="sm" variant="secondary" @click="remove(it)">Remove</AppButton>
          <AppButton size="sm" @click="setPrice(it)">Set price</AppButton>
        </div>
      </Card>
    </template>

    <!-- Stores today -->
    <h2 class="money mt-1 text-xl">Each store today</h2>
    <p v-if="!storeToday.length" class="text-mute">No approved stores yet. Approve a phone under Stocks › Store phones.</p>
    <Card v-for="s in storeToday" :key="s.id">
      <div class="flex items-baseline justify-between gap-3"><h3 class="money text-xl">{{ s.name }}</h3><span class="money text-[30px]">{{ peso(s.total) }}</span></div>
      <p class="text-sm font-semibold text-mute">Profit {{ peso(s.profit) }} · {{ s.count }} sales · last sale {{ s.last ? time(s.last) : 'none yet' }}</p>
      <p v-if="s.flag" class="mt-1 text-sm font-bold text-warn">{{ s.last ? `No sale recorded in ${Math.floor(s.quietHours)} hours.` : 'No sales recorded yet today.' }} Slow day, or not being logged?</p>
      <p v-else class="mt-1 text-sm font-bold text-go">Sales are being logged</p>
    </Card>

    <!-- Voids -->
    <h2 class="money mt-1 text-xl">Voided today</h2>
    <Card>
      <p v-if="!voids.length" class="text-mute">No voids today.</p>
      <template v-else>
        <p class="text-sm font-semibold text-mute">Sales a store keeper cancelled. They don’t count in totals.</p>
        <div v-for="v in voids" :key="v.id" class="flex items-center gap-2.5 border-b border-line py-2.5 last:border-0">
          <ProductIcon :shape="itemOf(v.itemId).shape" :color="itemOf(v.itemId).color" :size="36" />
          <div class="min-w-0 flex-1"><b class="line-through opacity-60">{{ v.itemName }} × {{ v.qty }} · {{ storeName(v.storeId) }}</b>
            <p class="text-sm text-mute">Sold {{ time(v.at?.toDate()) }} · <span class="font-bold text-danger">voided {{ time(v.voidAt?.toDate()) }}</span></p></div>
          <span class="money text-xl line-through opacity-60">{{ peso(v.qty * v.price) }}</span>
        </div>
      </template>
    </Card>

    <!-- Running low -->
    <h2 class="money mt-1 text-xl">Running low</h2>
    <Card>
      <p v-if="!lows.length" class="text-mute">Nothing low.</p>
      <div v-for="l in lows" :key="l.s.id + l.it.id" class="flex items-center gap-2.5 py-1.5">
        <ProductIcon :shape="l.it.shape" :color="l.it.color" :size="36" />
        <div class="min-w-0 flex-1"><b>{{ l.it.name }}</b><p class="text-sm text-mute">{{ l.s.name }}</p></div>
        <span class="money text-xl text-danger">{{ l.q }} left</span>
      </div>
    </Card>

    <!-- 7 days -->
    <h2 class="money mt-1 text-xl">Last 7 days</h2>
    <div class="flex flex-wrap gap-4 text-sm"><span v-for="s in approvedStores" :key="s.id"><i class="mr-1.5 inline-block size-3 rounded-[3px] align-[-1px]" :style="{ background: colorOf(s.id) }" />{{ s.name }}</span></div>
    <div class="grid gap-2">
      <div v-for="d in days7" :key="d.k" class="grid grid-cols-[4.2em_minmax(0,1fr)_4.6em] items-center gap-2 text-sm">
        <span :class="d.label === 'Today' ? 'font-bold' : 'text-mute'">{{ d.label }}</span>
        <span class="flex h-[22px] overflow-hidden rounded-md bg-surface"><span v-for="p in d.per" :key="p.id" :style="{ width: (p.v / max7 * 100) + '%', background: colorOf(p.id) }" /></span>
        <span class="text-right font-bold tabular-nums">{{ peso(d.per.reduce((a, p) => a + p.v, 0)) }}</span>
      </div>
    </div>

    <!-- Monthly -->
    <h2 class="money mt-1 text-xl">Monthly sales</h2>
    <div class="flex gap-2"><Chip v-for="n in [0, 1, 2]" :key="n" :selected="mOff === n" @click="mOff = n">{{ n ? mName(n) : 'This month' }}</Chip></div>
    <Card>
      <div class="flex items-end justify-between"><div><b>{{ mName(mOff) }}</b><p v-if="!mOff" class="text-sm text-mute">1 to {{ month.nDays }}</p></div><span class="money text-[30px]">{{ peso(month.all.sales) }}</span></div>
      <p v-if="month.change !== null" :class="['mt-1 text-sm font-bold', month.change >= 0 ? 'text-go' : 'text-warn']">{{ month.change >= 0 ? '+' : '' }}{{ month.change }}% vs {{ month.vsLabel }}</p>
      <div class="mt-3 grid grid-cols-2 gap-3">
        <div><p class="text-sm text-mute">Cost of items sold</p><p class="money text-[22px]">{{ peso(month.all.cost) }}</p></div>
        <div><p class="text-sm text-mute">Profit</p><p class="money text-[22px] text-go">{{ peso(month.profit) }}</p></div>
        <div><p class="text-sm text-mute">Margin</p><p class="money text-[22px]">{{ pct(month.profit, month.all.sales) }}</p></div>
        <div><p class="text-sm text-mute">Average a day</p><p class="money text-[22px]">{{ peso(month.all.sales / month.nDays) }}</p></div>
        <div><p class="text-sm text-mute">Best day</p><p class="money text-[22px]">{{ month.best }}</p></div>
      </div>
      <p v-if="month.all.missingCost" class="mt-2 text-sm font-bold text-warn">{{ month.all.missingCost }} sales had no cost, so profit is overstated.</p>
      <table class="mt-3 w-full text-sm">
        <thead><tr class="border-b-2 border-line text-left text-mute"><th class="py-1.5 font-semibold">Store</th><th class="text-right font-semibold">Sales</th><th class="text-right font-semibold">Profit</th><th class="text-right font-semibold">Margin</th></tr></thead>
        <tbody><tr v-for="s in month.perStore" :key="s.id" class="border-b border-line"><td class="py-2">{{ s.name }}</td><td class="text-right tabular-nums">{{ peso(s.sales) }}</td><td class="text-right tabular-nums">{{ peso(s.profit) }}</td><td class="text-right tabular-nums">{{ pct(s.profit, s.sales) }}</td></tr></tbody>
      </table>
      <div class="mt-3 flex h-[90px] items-end gap-0.5" role="img" :aria-label="`Sales each day of ${mName(mOff)}`">
        <span v-for="(d, i) in month.daily" :key="i" class="flex h-full flex-1 flex-col-reverse">
          <span v-for="p in d" :key="p.id" :style="{ height: (p.v / month.dmax * 100) + '%', background: colorOf(p.id) }" />
        </span>
      </div>
      <div class="flex justify-between text-[13px] text-mute"><span>Day 1</span><span>Day {{ month.nDays }}</span></div>
    </Card>
  </main>
</template>
