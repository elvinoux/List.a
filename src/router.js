import { createRouter, createWebHistory } from 'vue-router'
import { session, whenReady, storeGate } from './lib/session'

const routes = [
  { path: '/', redirect: () => (session.role === 'owner' ? '/owner' : session.role === 'store' ? '/sell' : '/welcome') },
  { path: '/welcome', component: () => import('./views/auth/Welcome.vue'), meta: { guest: true } },
  { path: '/owner/login', component: () => import('./views/auth/OwnerLogin.vue'), meta: { guest: true } },
  { path: '/store/login', component: () => import('./views/auth/StoreLogin.vue'), meta: { guest: true } },
  { path: '/store/signup', component: () => import('./views/auth/StoreSignup.vue'), meta: { setup: true } },
  { path: '/store/pin', component: () => import('./views/auth/PinSetup.vue'), meta: { setup: true } },
  { path: '/store/waiting', component: () => import('./views/auth/Waiting.vue'), meta: { setup: true } },
  { path: '/lock', component: () => import('./views/auth/Lock.vue'), meta: { setup: true } },
  {
    path: '/', component: () => import('./layouts/StoreLayout.vue'), meta: { store: true },
    children: [
      { path: 'sell', component: () => import('./views/store/Sell.vue') },
      { path: 'restock', component: () => import('./views/store/Restock.vue') },
      { path: 'today', component: () => import('./views/store/Today.vue') },
      { path: 'expenses', component: () => import('./views/store/Expenses.vue') },
      { path: 'profile', component: () => import('./views/store/Profile.vue') }
    ]
  },
  {
    path: '/owner', component: () => import('./layouts/OwnerLayout.vue'), meta: { owner: true },
    children: [
      { path: '', redirect: '/owner/metrics' },
      { path: 'metrics', component: () => import('./views/owner/Metrics.vue') },
      { path: 'stocks', component: () => import('./views/owner/Stocks.vue') },
      { path: 'profile', component: () => import('./views/owner/Profile.vue') }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

export const router = createRouter({ history: createWebHistory(), routes })

export function requiredPath(to) {
  // The owner link (/owner) works on any phone, even one logged in as a store:
  // it opens the owner sign-in, and the store stays logged in unless the owner's Google account is used.
  const ownerLink = to.path === '/owner/login' || to.matched.some(r => r.meta.owner)
  if (ownerLink && session.role !== 'owner') return '/owner/login'
  if (!session.user) {
    if (to.meta.guest || to.path === '/store/signup') return null
    return '/welcome'
  }
  if (session.role === 'owner') return to.matched.some(r => r.meta.owner) ? null : '/owner'
  const gate = storeGate()
  if (gate) return to.path === gate ? null : gate
  return to.matched.some(r => r.meta.store) ? null : '/sell'
}

router.beforeEach(async to => {
  await whenReady
  const need = requiredPath(to)
  return need && need !== to.path ? need : true
})
