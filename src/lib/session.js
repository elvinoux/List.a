import { reactive } from 'vue'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db, OWNER_EMAIL } from '../firebase'

// role: null (signed out) | 'owner' | 'store'
// store: the stores/{uid} doc for a store phone (null until signed up)
export const session = reactive({ ready: false, user: null, role: null, store: null, storeLoaded: false, unlocked: false })

let unsubStore = null
let resolveReady
export const whenReady = new Promise(r => (resolveReady = r))

onAuthStateChanged(auth, user => {
  unsubStore?.(); unsubStore = null
  Object.assign(session, { user, role: null, store: null, storeLoaded: false, unlocked: false })
  if (!user) { session.ready = true; resolveReady(); return }
  if ((user.email || '').toLowerCase() === OWNER_EMAIL && user.providerData.some(p => p.providerId === 'google.com')) {
    session.role = 'owner'; session.ready = true; resolveReady(); return
  }
  session.role = 'store'
  unsubStore = onSnapshot(doc(db, 'stores', user.uid), snap => {
    session.store = snap.exists() ? { id: snap.id, ...snap.data() } : null
    session.storeLoaded = true
    session.ready = true; resolveReady()
  }, () => { session.storeLoaded = true; session.ready = true; resolveReady() })
})

export async function logOut() { await signOut(auth) }

// Where a store phone must be, given its state. Returns null when it may use the app.
export function storeGate() {
  if (session.role !== 'store') return null
  if (!session.storeLoaded) return null
  if (!session.store) return '/store/signup'
  if (!session.store.pinHash) return '/store/pin'
  if (!session.store.approved) return '/store/waiting'
  if (!session.unlocked) return '/lock'
  return null
}
