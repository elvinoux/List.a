import { reactive, computed, watch } from 'vue'
import { session } from './session'
import { watchItems, watchStock, watchTodaySales, watchTodayExpenses, watchMyRemovals } from './data'

// One live subscription per store phone, shared by Sell, Restock, Today and Expenses.
export const sd = reactive({ items: [], stock: {}, sales: [], expenses: [], removals: [], loaded: false, error: '' })
let subs = []
watch(() => (session.role === 'store' && session.store?.approved ? session.user.uid : null), uid => {
  subs.forEach(u => u()); subs = []
  Object.assign(sd, { items: [], stock: {}, sales: [], expenses: [], removals: [], loaded: false })
  if (!uid) return
  subs = [
    watchItems(v => { sd.items = v.sort((a, b) => a.name.localeCompare(b.name)); sd.loaded = true }),
    watchStock(uid, v => (sd.stock = v)),
    watchTodaySales(uid, v => (sd.sales = v)),
    watchTodayExpenses(uid, v => (sd.expenses = v)),
    watchMyRemovals(uid, v => (sd.removals = v))
  ]
}, { immediate: true })

export const todayTotal = computed(() => sd.sales.filter(s => !s.void).reduce((n, s) => n + s.qty * s.price, 0))
export const todayExpenses = computed(() => sd.expenses.filter(x => !x.void).reduce((n, x) => n + x.amount, 0))
export const leftOf = id => sd.stock[id] ?? 0
// Item ids this store has asked the owner to remove, still waiting
export const pendingRemoval = computed(() => new Set(sd.removals.filter(r => r.status === 'pending').map(r => r.itemId)))
