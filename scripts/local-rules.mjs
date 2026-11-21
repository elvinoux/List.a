// Makes a local copy of the rules with the fake owner email, for the emulator only.
import { readFileSync, writeFileSync } from 'node:fs'
const rules = readFileSync('firestore.rules', 'utf8')
  .replace(/request.auth.token.email == '[^']*'/, "request.auth.token.email == 'owner@example.com'")
  .replace(/\n\s*&& request\.auth\.token\.email_verified == true/, '')
writeFileSync('firestore.local.rules', rules)
console.log('firestore.local.rules ready (owner = owner@example.com)')
