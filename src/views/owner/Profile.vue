<script setup>
import { ref, computed } from 'vue'
import { session, logOut } from '../../lib/session'
import { od, approvedStores } from '../../lib/ownerData'
import { showToast } from '../../lib/toast'
import AppButton from '../../components/AppButton.vue'

const asking = ref(false), busy = ref(false)
const waiting = computed(() => od.stores.filter(s => !s.approved).length)
const rows = computed(() => [
  { label: 'Name', value: session.user?.displayName },
  { label: 'Email', value: session.user?.email },
  { label: 'Signed in with', value: 'Google' },
  { label: 'Stores', value: `${approvedStores.value.length} logged in${waiting.value ? ` · ${waiting.value} waiting for you` : ''}`, ok: waiting.value ? false : undefined }
].filter(r => r.value))

async function doLogOut() {
  busy.value = true
  try { await logOut() } catch { showToast('Could not log out. Check the internet and try again.', { error: true }); busy.value = false }
}
</script>

<template>
  <section class="px-4 pt-4 pb-6">
    <h1 class="money text-[26px]">Profile</h1>
    <p class="mt-1.5 text-mute">Your owner account.</p>

    <dl class="mt-3 surface-card overflow-hidden">
      <div v-for="r in rows" :key="r.label" class="flex flex-col gap-0.5 border-b border-line px-4 py-3 last:border-b-0">
        <dt class="text-sm font-semibold text-mute">{{ r.label }}</dt>
        <dd :class="['break-words font-bold', r.ok === false && 'text-warn']">{{ r.value }}</dd>
      </div>
    </dl>

    <div class="mt-5 surface-card p-4">
      <template v-if="!asking">
        <AppButton block variant="danger" @click="asking = true">Log out</AppButton>
        <p class="mt-2 text-sm text-mute">You will need to sign in with Google again. Store phones stay logged in.</p>
      </template>
      <template v-else>
        <p class="font-bold">Log out of the owner view?</p>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <AppButton variant="secondary" :disabled="busy" @click="asking = false">Stay</AppButton>
          <AppButton variant="danger" :disabled="busy" @click="doLogOut">{{ busy ? 'Logging out…' : 'Log out' }}</AppButton>
        </div>
      </template>
    </div>
  </section>
</template>
