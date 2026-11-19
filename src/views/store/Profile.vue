<script setup>
import { ref, computed } from 'vue'
import { session, logOut } from '../../lib/session'
import { showToast } from '../../lib/toast'
import { clearDraft } from './restockState'
import AppButton from '../../components/AppButton.vue'

const asking = ref(false), busy = ref(false)
const since = computed(() => session.store?.createdAt?.toDate().toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }))
const rows = computed(() => [
  { label: 'Store name', value: session.store?.name },
  { label: 'Email', value: session.user?.email || session.store?.email },
  { label: 'Status', value: session.store?.approved ? 'Approved by the owner' : 'Waiting for the owner', ok: session.store?.approved },
  { label: 'Set up on', value: since.value }
].filter(r => r.value))

const lock = () => (session.unlocked = false)
async function doLogOut() {
  busy.value = true
  try { await logOut(); clearDraft() } catch { showToast('Could not log out. Check the internet and try again.', { error: true }); busy.value = false }
}
</script>

<template>
  <section class="px-4 pt-4 pb-6">
    <h1 class="money text-[26px]">Profile</h1>
    <p class="text-mute">This phone’s store details.</p>

    <dl class="mt-3 surface-card overflow-hidden">
      <div v-for="r in rows" :key="r.label" class="flex flex-col gap-0.5 border-b border-line px-4 py-3 last:border-b-0">
        <dt class="text-sm font-semibold text-mute">{{ r.label }}</dt>
        <dd :class="['break-words font-bold', r.ok === true && 'text-go', r.ok === false && 'text-warn']">{{ r.value }}</dd>
      </div>
    </dl>

    <div class="mt-5 flex flex-col gap-2">
      <AppButton block variant="secondary" @click="lock">Lock this phone</AppButton>
      <p class="text-sm text-mute">Locking keeps you logged in. Unlock with the PIN.</p>
    </div>

    <div class="mt-5 surface-card p-4">
      <template v-if="!asking">
        <AppButton block variant="danger" @click="asking = true">Log out</AppButton>
        <p class="mt-2 text-sm text-mute">You will need the store email and password to log in again.</p>
      </template>
      <template v-else>
        <p class="font-bold">Log out of {{ session.store?.name || 'this store' }}?</p>
        <p class="text-sm text-mute">Unsaved restock counts on this phone will be lost.</p>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <AppButton variant="secondary" :disabled="busy" @click="asking = false">Stay</AppButton>
          <AppButton variant="danger" :disabled="busy" @click="doLogOut">{{ busy ? 'Logging out…' : 'Log out' }}</AppButton>
        </div>
      </template>
    </div>
  </section>
</template>
