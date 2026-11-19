# List.a

Daily sales and stock for sari-sari stores. Vue 3 + Vite + Tailwind v4 + Firebase (Firestore, Auth, Hosting).
Design source: Figma file "List.a" (Design guide + Flows pages).

## Setup (once)

1. **Firebase project**: console.firebase.google.com → Add project (Spark / free plan is enough).
2. **Add a Web app** → copy the config into `.env.local` (see `.env.example`). Set `VITE_OWNER_EMAIL` to your Google email.
3. **Authentication** → Sign-in method → enable **Google** and **Email/Password**.
4. **Firestore** → Create database (production mode, region `asia-southeast1`).
5. In `firestore.rules`, replace `OWNER_EMAIL` with your Google email.
6. Install and deploy:
   ```
   npm install
   npm install -g firebase-tools
   firebase login
   firebase use --add          # pick your project
   firebase deploy --only firestore:rules,firestore:indexes
   npm run build && firebase deploy --only hosting
   ```
7. Open the hosting link on a phone → "Add to Home screen".

Local dev: `npm run dev`.

## First run

- **You**: open the link → "I'm the owner" → Google.
- **Each store phone** (you do this, on the phone): "A store" → "New store? Create a store login" → name, store email, password → choose PIN → phone shows "Waiting for the owner".
- On your phone: Stocks → Store phones → **Approve**. The store phone unlocks with the PIN.
- Add items: from the store phone ("+ Item not in the list"), then set cost and price on Metrics → "New items need a price".

## How data works

| Collection | What |
|---|---|
| `stores/{uid}` | One per store phone login. `approved`, `pinHash` |
| `stores/{uid}/stock/{itemId}` | `qty` on the shelf for that store |
| `items/{id}` | Shared product list. `price`/`cost` null until the owner sets them |
| `sales/{id}` | One per sale. Keeps price and cost at that moment. Voided, never deleted |
| `restocks/{id}` | One per Save restock |
| `dailyTotals/{storeId}_{YYYY-MM-DD}` | Running totals so the dashboard reads ~90 small docs, not every sale |

**Online only.** Saves use Firestore transactions, which fail without signal instead of queueing.
Each sale/restock gets its ID when the screen opens, so retrying after "No signal" can't count twice.

## Test before giving it to the stores

1. Airplane mode on → Save sale → must say "Not saved. No signal." → airplane off → Try again → sale appears once.
2. Store phone: try to change a price (it can't; there's no screen, and the rules block it).
3. Sell 3 things, void 1 → owner's today total = the 2 kept.
4. Owner: Log out this phone → store phone shows "Waiting for the owner" within seconds.

## Known limits

- The PIN is a convenience lock, not real security. The login + rules are the security.
- Rules can't verify stock increments or daily totals amounts. A tampered phone could write wrong numbers; the stock check catches it.
- Single owner account (one Google email in the rules).
