// The PIN is a convenience lock for the store phone, not real security.
// Real security is the Firebase login + Firestore rules.
export async function hashPin(storeId, pin) {
  const data = new TextEncoder().encode(`${storeId}:${pin}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}
