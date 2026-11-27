import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'

const env = import.meta.env
export const app = initializeApp({
  apiKey: env.VITE_FB_API_KEY,
  authDomain: env.VITE_FB_AUTH_DOMAIN,
  projectId: env.VITE_FB_PROJECT_ID,
  appId: env.VITE_FB_APP_ID
})

export const auth = getAuth(app)
// Default web Firestore = memory cache only. No offline persistence: the app is online-only by decision.
export const db = getFirestore(app)
export const google = new GoogleAuthProvider()
export const OWNER_EMAIL = (env.VITE_OWNER_EMAIL || '').toLowerCase()

// `npm run dev:local` talks to the local emulators instead of a real Firebase project.
if (env.VITE_USE_EMULATOR === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
