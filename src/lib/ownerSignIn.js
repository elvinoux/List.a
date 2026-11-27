import { initializeApp, getApps } from 'firebase/app'
import {
  initializeAuth, inMemoryPersistence, browserPopupRedirectResolver, connectAuthEmulator,
  signInWithPopup, signInWithCredential, signOut, GoogleAuthProvider
} from 'firebase/auth'
import { app, auth, google, OWNER_EMAIL } from '../firebase'

// Owner Google sign-in that is safe to start from a store phone.
// Google sign-in happens on a separate, throw-away auth instance first. Only when the
// account is the owner does the real app switch to it; otherwise the store stays logged in.
let checkAuth = null
function getCheckAuth() {
  if (checkAuth) return checkAuth
  const checkApp = getApps().find(a => a.name === 'owner-check') || initializeApp(app.options, 'owner-check')
  checkAuth = initializeAuth(checkApp, { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver })
  if (import.meta.env.VITE_USE_EMULATOR === 'true') connectAuthEmulator(checkAuth, 'http://127.0.0.1:9099', { disableWarnings: true })
  return checkAuth
}

export class NotOwnerError extends Error {}

// Resolves when the app is signed in as the owner. Throws NotOwnerError for any other
// Google account, or the Firebase error (e.g. auth/popup-closed-by-user).
export async function signInAsOwner() {
  const a = getCheckAuth()
  const res = await signInWithPopup(a, google)
  const email = (res.user.email || '').toLowerCase()
  const cred = GoogleAuthProvider.credentialFromResult(res)
  await signOut(a)
  if (email !== OWNER_EMAIL || !cred) throw new NotOwnerError(email)
  await signInWithCredential(auth, cred)
}

// Text for a failed owner sign-in, or '' when the person just closed the Google window.
export function ownerSignInError(e) {
  if (e instanceof NotOwnerError) return 'This Google account is not the owner.'
  if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return ''
  if (e?.code === 'auth/popup-blocked') return 'The browser blocked the Google window. Allow pop-ups for this site, then try again.'
  if (e?.code === 'auth/network-request-failed') return 'Could not sign in. Check your signal and try again.'
  return `Could not sign in (${e?.code || 'unknown error'}). Try again.`
}
