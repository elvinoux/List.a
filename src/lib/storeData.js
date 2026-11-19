import { reactive, computed, watch } from 'vue'
import { session } from './session'
import { watchItems, watchStock, watchTodaySales } from './data'

// One live subscription per store phone, shared by Sell, Restock and Today.
export const sd = reactive({ items: [], stock: {}, sales: [], loaded: false, error: '' })
let subs = []
watch(() => (session.role === 'store' && session.store?.approved ? session.user.uid : null), uid => {
  subs.forEach(u => u()); subs = []
  Object.assign(sd, { items: [], stock: {}, sales: [], loaded: false })
  if (!uid) return
  subs = [
    watchItems(v => { sd.items = v.sort((a, b) => a.name.localeCompare(b.name)); sd.loaded = true }),
    watchStock(uid, v => (sd.stock = v)),
    watchTodaySales(uid, v => (sd.sales = v))
  ]
}, { immediate: true })

export const todayTotal = computed(() => sd.sales.filter(s => !s.void).reduce((n, s) => n + s.qty * s.price, 0))
export const leftOf = id => sd.stock[id] ?? 0
