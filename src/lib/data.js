import {
  collection, doc, onSnapshot, query, where, orderBy, runTransaction, writeBatch, setDoc, updateDoc,
  serverTimestamp, increment, Timestamp
} from 'firebase/firestore'
import { db } from '../firebase'
import { dayKey, startOfDay, colorFor } from './format'
import { t } from './i18n'

// ---------- Online-only guard ----------
// Transactions need the server, so they fail without signal instead of queueing.
// The timeout stops a save from hanging forever on a weak connection.
export class OfflineError extends Error {}
async function online(fn, ms = 10000) {
  if (!navigator.onLine) throw new OfflineError('offline')
  let t
  try {
    return await Promise.race([fn(), new Promise((_, rej) => (t = setTimeout(() => rej(new OfflineError('timeout')), ms)))])
  } finally { clearTimeout(t) }
}
export const saveErrorText = e => (e instanceof OfflineError || e?.code === 'unavailable')
  ? t('err.offline')
  : t('err.other')

// ---------- Reads (live) ----------
const live = (q, cb) => onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))))

export const watchItems = cb => live(query(collection(db, 'items'), where('hidden', '==', false)), cb)
export const watchStock = (storeId, cb) => onSnapshot(collection(db, 'stores', storeId, 'stock'), s => {
  const m = {}; s.forEach(d => (m[d.id] = d.data().qty || 0)); cb(m)
})
export const watchTodaySales = (storeId, cb) => live(query(collection(db, 'sales'),
  where('storeId', '==', storeId), where('at', '>=', Timestamp.fromDate(startOfDay())), orderBy('at', 'desc')), cb)

// Owner
export const watchStores = cb => live(collection(db, 'stores'), cb)
export const watchAllTodaySales = cb => live(query(collection(db, 'sales'),
  where('at', '>=', Timestamp.fromDate(startOfDay())), orderBy('at', 'desc')), cb)
export const watchDailyTotals = (fromKey, cb) => live(query(collection(db, 'dailyTotals'), where('date', '>=', fromKey)), cb)
export const watchNewItems = cb => live(query(collection(db, 'items'), where('hidden', '==', false), where('price', '==', null)), cb)

// ---------- Store keeper writes ----------
// saleId is made when the sale sheet opens, so a retry after "No signal" can never double-count.
export function recordSale({ saleId, storeId, item, qty }) {
  return online(() => runTransaction(db, async tx => {
    const saleRef = doc(db, 'sales', saleId)
    if ((await tx.get(saleRef)).exists()) return
    const date = dayKey()
    tx.set(saleRef, {
      storeId, itemId: item.id, itemName: item.name, qty, price: item.price, cost: item.cost ?? null,
      date, at: serverTimestamp(), void: false
    })
    tx.set(doc(db, 'stores', storeId, 'stock', item.id), { qty: increment(-qty) }, { merge: true })
    tx.set(doc(db, 'dailyTotals', `${storeId}_${date}`), {
      storeId, date, sales: increment(qty * item.price), cost: increment(qty * (item.cost ?? 0)),
      count: increment(1), missingCost: increment(item.cost == null ? 1 : 0), lastSaleAt: serverTimestamp()
    }, { merge: true })
  }))
}

// Void never deletes. Undo of a sale is a void too.
export function voidSale(saleId) {
  return online(() => runTransaction(db, async tx => {
    const ref = doc(db, 'sales', saleId)
    const snap = await tx.get(ref)
    if (!snap.exists() || snap.data().void) return
    const s = snap.data()
    tx.update(ref, { void: true, voidAt: serverTimestamp() })
    tx.set(doc(db, 'stores', s.storeId, 'stock', s.itemId), { qty: increment(s.qty) }, { merge: true })
    tx.set(doc(db, 'dailyTotals', `${s.storeId}_${s.date}`), {
      sales: increment(-s.qty * s.price), cost: increment(-s.qty * (s.cost ?? 0)), count: increment(-1),
      missingCost: increment(s.cost == null ? -1 : 0), voids: increment(1)
    }, { merge: true })
  }))
}

// lines: [{ itemId, qty }]
export function saveRestock({ restockId, storeId, lines }) {
  return online(() => runTransaction(db, async tx => {
    const ref = doc(db, 'restocks', restockId)
    if ((await tx.get(ref)).exists()) return
    tx.set(ref, { storeId, lines, at: serverTimestamp(), date: dayKey() })
    for (const l of lines) tx.set(doc(db, 'stores', storeId, 'stock', l.itemId), { qty: increment(l.qty) }, { merge: true })
  }))
}
export function undoRestock({ storeId, lines }) {
  const b = writeBatch(db)
  for (const l of lines) b.set(doc(db, 'stores', storeId, 'stock', l.itemId), { qty: increment(-l.qty) }, { merge: true })
  return online(() => b.commit())
}

// cost: what one piece cost the store (bundle price ÷ pieces). buy: how it was bought, for the owner to see.
export function addItem({ storeId, name, kind, shape, qty, cost = null, buy = null }) {
  const ref = doc(collection(db, 'items'))
  const b = writeBatch(db)
  b.set(ref, { name: name.trim(), kind, shape, color: colorFor(name.trim()), price: null, cost, buy, hidden: false, createdByStore: storeId, createdAt: serverTimestamp() })
  b.set(doc(db, 'stores', storeId, 'stock', ref.id), { qty: Number(qty) || 0 })
  return online(() => b.commit())
}

// ---------- Setup ----------
export const createStoreDoc = (uid, { name, email }) =>
  setDoc(doc(db, 'stores', uid), { name: name.trim(), email, approved: false, pinHash: null, createdAt: serverTimestamp() })
export const setPinHash = (uid, pinHash) => updateDoc(doc(db, 'stores', uid), { pinHash })

// ---------- Owner writes ----------
export const setItemPrice = (id, { price, cost }) => online(() => updateDoc(doc(db, 'items', id), { price, cost }))
export const hideItem = id => online(() => updateDoc(doc(db, 'items', id), { hidden: true }))
export const setApproved = (storeId, approved) => online(() => updateDoc(doc(db, 'stores', storeId), { approved }))
export const renameStore = (storeId, name) => online(() => updateDoc(doc(db, 'stores', storeId), { name: name.trim() }))

// ---------- Expenses ----------
// Money a store spends from the drawer (ice, bags, transport...). Counted in dailyTotals.expenses,
// so daily and monthly net = sales − expenses. Like sales, never deleted: only voided.
export const watchTodayExpenses = (storeId, cb) => live(query(collection(db, 'expenses'),
  where('storeId', '==', storeId), where('at', '>=', Timestamp.fromDate(startOfDay())), orderBy('at', 'desc')), cb)
export const watchAllTodayExpenses = cb => live(query(collection(db, 'expenses'),
  where('at', '>=', Timestamp.fromDate(startOfDay())), orderBy('at', 'desc')), cb)

// expenseId is made when the sheet opens, so a retry can never double-count.
export function addExpense({ expenseId, storeId, name, amount, reason }) {
  return online(() => runTransaction(db, async tx => {
    const ref = doc(db, 'expenses', expenseId)
    if ((await tx.get(ref)).exists()) return
    const date = dayKey()
    tx.set(ref, { storeId, name: name.trim(), amount, reason: reason.trim(), date, at: serverTimestamp(), void: false })
    tx.set(doc(db, 'dailyTotals', `${storeId}_${date}`), {
      storeId, date, expenses: increment(amount), expenseCount: increment(1)
    }, { merge: true })
  }))
}
export function voidExpense(expenseId) {
  return online(() => runTransaction(db, async tx => {
    const ref = doc(db, 'expenses', expenseId)
    const snap = await tx.get(ref)
    if (!snap.exists() || snap.data().void) return
    const x = snap.data()
    tx.update(ref, { void: true, voidAt: serverTimestamp() })
    tx.set(doc(db, 'dailyTotals', `${x.storeId}_${x.date}`), { expenses: increment(-x.amount), expenseCount: increment(-1) }, { merge: true })
  }))
}

// ---------- Remove-item requests ----------
// A store keeper asks to remove an item, with a reason. Only the owner can remove it.
export const watchMyRemovals = (storeId, cb) => live(query(collection(db, 'removals'), where('storeId', '==', storeId)), cb)
export const watchPendingRemovals = cb => live(query(collection(db, 'removals'), where('status', '==', 'pending')), cb)
export function requestRemoval({ storeId, item, reason }) {
  return online(() => setDoc(doc(collection(db, 'removals')), {
    storeId, itemId: item.id, itemName: item.name, reason: reason.trim(), status: 'pending', at: serverTimestamp()
  }))
}
// Owner: approve hides the item for every store; reject keeps it.
export function decideRemoval(req, approve) {
  const b = writeBatch(db)
  b.update(doc(db, 'removals', req.id), { status: approve ? 'approved' : 'rejected', decidedAt: serverTimestamp() })
  if (approve) b.update(doc(db, 'items', req.itemId), { hidden: true })
  return online(() => b.commit())
}
