import { reactive, computed, watch } from 'vue'
import { session } from './session'
import { watchStores, watchItems, watchAllTodaySales, watchDailyTotals, watchStock, watchAllTodayExpenses, watchPendingRemovals } from './data'
import { dayKey } from './format'

export const od = reactive({ stores: [], items: [], todaySales: [], todayExpenses: [], removals: [], totals: [], stock: {} })
let subs = [], stockSubs = {}
const firstOfMonthsAgo = n => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n); return d }

watch(() => session.role === 'owner', on => {
  subs.forEach(u => u()); subs = []; Object.values(stockSubs).forEach(u => u()); stockSubs = {}
  Object.assign(od, { stores: [], items: [], todaySales: [], todayExpenses: [], removals: [], totals: [], stock: {} })
  if (!on) return
  subs = [
    watchStores(v => {
      od.stores = v.sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0))
      for (const s of v) if (!stockSubs[s.id]) stockSubs[s.id] = watchStock(s.id, m => (od.stock = { ...od.stock, [s.id]: m }))
    }),
    watchItems(v => (od.items = v.sort((a, b) => a.name.localeCompare(b.name)))),
    watchAllTodaySales(v => (od.todaySales = v)),
    watchAllTodayExpenses(v => (od.todayExpenses = v)),
    watchPendingRemovals(v => (od.removals = v.sort((a, b) => (a.at?.seconds || 0) - (b.at?.seconds || 0)))),
    watchDailyTotals(dayKey(firstOfMonthsAgo(3)), v => (od.totals = v))
  ]
}, { immediate: true })

export const STORE_COLORS = ['var(--color-store1)', 'var(--color-store2)', '#e3b520', '#1aa38a', '#8e44ad']
export const colorOf = id => STORE_COLORS[Math.max(0, od.stores.findIndex(s => s.id === id)) % STORE_COLORS.length]
export const storeName = id => od.stores.find(s => s.id === id)?.name || 'Store'
export const approvedStores = computed(() => od.stores.filter(s => s.approved))

// Sum dailyTotals for a store (or all) over a date range [from, to] (YYYY-MM-DD, inclusive).
// net = sales − expenses (what the store made after spending). profit = sales − cost of items − expenses.
export function sumTotals({ from, to, storeId = null }) {
  const t = od.totals.filter(t => t.date >= from && t.date <= to && (!storeId || t.storeId === storeId))
    .reduce((a, t) => ({ sales: a.sales + (t.sales || 0), cost: a.cost + (t.cost || 0), expenses: a.expenses + (t.expenses || 0),
      count: a.count + (t.count || 0), missingCost: a.missingCost + (t.missingCost || 0) }),
      { sales: 0, cost: 0, expenses: 0, count: 0, missingCost: 0 })
  return { ...t, net: t.sales - t.expenses, profit: t.sales - t.cost - t.expenses }
}
