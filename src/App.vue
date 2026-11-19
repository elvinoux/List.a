<script setup>
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { session } from './lib/session'
import { requiredPath } from './router'
import Toast from './components/Toast.vue'

const route = useRoute(), router = useRouter()
// Auth or store state changed (approved, logged out by owner, PIN set): move to the right screen.
watch(() => [session.user, session.role, session.store?.approved, session.store?.pinHash, !!session.store, session.unlocked, session.storeLoaded], () => {
  if (!session.ready) return
  const need = requiredPath(route)
  if (need && need !== route.path) router.replace(need)
})
</script>

<template>
  <router-view />
  <Toast />
</template>
