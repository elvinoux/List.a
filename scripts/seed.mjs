// Fills the LOCAL emulator with sample stores, items, stock and 3 months of sales.
// Run `npm run emulate` in one terminal first, then `npm run seed` in another.
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore'
import { createHash } from 'node:crypto'

initializeApp({ projectId: 'demo-lista' })
const auth = getAuth(), db = getFirestore()
const pinHash = (uid, pin) => createHash('sha256').update(`${uid}:${pin}`).digest('hex')
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
let s = 20261119; const r = () => (s = (s * 16807) % 2147483647) / 2147483647

async function user(email, password) {
  try { return (await auth.getUserByEmail(email)).uid } catch { return (await auth.createUser({ email, password, emailVerified: true })).uid }
}

const ITEMS = [
  ['Cola 290ml', 'Drinks', 'bottle', '#d62b1f', 20, 16], ['Water 500ml', 'Drinks', 'bottle', '#2a7fd4', 15, 11],
  ['3-in-1 coffee', 'Drinks', 'sachet', '#7a4a2a', 10, 7.5], ['Instant noodles', 'Food', 'pack', '#f08a12', 18, 14],
  ['Egg', 'Food', 'egg', '#e8c79a', 9, 7.5], ['Sardines', 'Food', 'can', '#c0392b', 25, 21],
  ['Rice 1 kg', 'Repack', 'sack', '#cdb98d', 52, 46], ['Sugar ¼ kg', 'Repack', 'sack', '#a99c80', 20, 16.5],
  ['Cooking oil', 'Repack', 'pouch', '#e3b520', 15, 12], ['Soy sauce', 'Repack', 'pouch', '#5a3520', 10, 7],
  ['Shampoo sachet', 'Personal care', 'sachet', '#8e44ad', 8, 6.5], ['Bath soap', 'Personal care', 'bar', '#1aa38a', 28, 23],
  ['Garlic powder', 'Repack', 'spices', '#b5562a', 12, 9], ['Matches box', 'Other', 'box', '#c68b4e', 3, 2]
]

const samal = await user('samal@example.com', 'password123!!')
const store2 = await user('store2@example.com', 'password123!!')
const pending = await user('store3@example.com', 'password123!!')
await db.doc(`stores/${samal}`).set({ name: 'Samal stall', email: 'samal@example.com', approved: true, pinHash: pinHash(samal, '1234'), createdAt: Timestamp.fromDate(new Date('2026-10-29')) })
await db.doc(`stores/${store2}`).set({ name: 'Store 2', email: 'store2@example.com', approved: true, pinHash: pinHash(store2, '1234'), createdAt: Timestamp.fromDate(new Date('2026-11-02')) })
await db.doc(`stores/${pending}`).set({ name: 'Store 3', email: 'store3@example.com', approved: false, pinHash: pinHash(pending, '1234'), createdAt: Timestamp.now() })

const items = []
for (const [name, kind, shape, color, price, cost] of ITEMS) {
  const ref = db.collection('items').doc()
  await ref.set({ name, kind, shape, color, price, cost, hidden: false, createdByStore: samal, createdAt: Timestamp.now() })
  items.push({ id: ref.id, name, price, cost })
}
const newItem = db.collection('items').doc()
await newItem.set({ name: 'Banana cue', kind: 'Food', shape: 'pack', color: '#e3b520', price: null, cost: null, hidden: false, createdByStore: samal, createdAt: Timestamp.now() })

for (const sid of [samal, store2]) {
  const b = db.batch()
  for (const it of items) b.set(db.doc(`stores/${sid}/stock/${it.id}`), { qty: 8 + Math.floor(r() * 36) })
  b.set(db.doc(`stores/${sid}/stock/${newItem.id}`), { qty: sid === samal ? 10 : 0 })
  await b.commit()
}
await db.doc(`stores/${samal}/stock/${items[4].id}`).set({ qty: 4 })
await db.doc(`stores/${samal}/stock/${items[6].id}`).set({ qty: 3 })
await db.doc(`stores/${store2}/stock/${items[11].id}`).set({ qty: 2 })

// 3 months of daily totals, plus real sale docs for today.
const now = new Date(), start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
for (const sid of [samal, store2]) {
  let batch = db.batch(), n = 0
  for (let d = new Date(start); d <= now; d.setDate(d.getDate() + 1)) {
    const today = key(d) === key(now)
    const count = Math.floor((sid === samal ? 22 : 14) + r() * 14)
    let sales = 0, cost = 0, last = null, voids = 0
    for (let i = 0; i < count; i++) {
      const it = items[Math.floor(r() ** 1.6 * items.length)], q = 1 + Math.floor(r() ** 2 * 3)
      sales += q * it.price; cost += q * it.cost
      if (today) {
        const at = new Date(now); at.setHours(7, 0, 0, 0); at.setTime(at.getTime() + r() * Math.max(now - at, 3600e3) * (sid === samal ? 1 : 0.6))
        if (at > now) at.setTime(now.getTime() - 60e3)
        last = !last || at > last ? at : last
        const v = i === 3 && sid === store2
        batch.set(db.collection('sales').doc(), { storeId: sid, itemId: it.id, itemName: it.name, qty: q, price: it.price, cost: it.cost, date: key(d), at: Timestamp.fromDate(at), void: v, ...(v ? { voidAt: Timestamp.fromDate(new Date(at.getTime() + 4 * 60e3)) } : {}) })
        if (v) { sales -= q * it.price; cost -= q * it.cost; voids++ }
        n++
      }
    }
    batch.set(db.doc(`dailyTotals/${sid}_${key(d)}`), { storeId: sid, date: key(d), sales, cost, count: count - voids, voids, missingCost: 0, ...(last ? { lastSaleAt: Timestamp.fromDate(last) } : {}) })
    if (++n > 400) { await batch.commit(); batch = db.batch(); n = 0 }
  }
  await batch.commit()
}
console.log(`Seeded.
  Owner:       Google sign-in → "Add new account" → owner@example.com
  Store phone: samal@example.com / password123!!  (PIN 1234)
  Store 2:     store2@example.com / password123!! (PIN 1234)
  Waiting:     store3@example.com / password123!! (not approved yet)`)
process.exit(0)
