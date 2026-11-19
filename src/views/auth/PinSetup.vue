<script setup>
import { ref } from 'vue'
import { session } from '../../lib/session'
import { hashPin } from '../../lib/pin'
import { setPinHash } from '../../lib/data'
import Keypad from '../../components/Keypad.vue'
import PinDots from '../../components/PinDots.vue'

const pin = ref(''), first = ref(''), bad = ref(false), err = ref('')
async function key(k) {
  err.value = ''
  if (k === 'del') { pin.value = pin.value.slice(0, -1); return }
  if (pin.value.length >= 4) return
  bad.value = false; pin.value += k
  if (pin.value.length < 4) return
  if (!first.value) { first.value = pin.value; pin.value = ''; return }
  if (pin.value !== first.value) { bad.value = true; pin.value = ''; first.value = ''; return }
  try {
    await setPinHash(session.user.uid, await hashPin(session.user.uid, pin.value))
    session.unlocked = true
  } catch { err.value = 'Not saved. Check your signal and try again.'; pin.value = ''; first.value = '' }
}
</script>

<template>
  <main class="flex min-h-full bg-page p-4">
    <div class="mx-auto flex w-full max-w-[480px] flex-col items-center justify-center gap-3 rounded-[28px] bg-sign px-4 py-10 text-center">
      <h1 class="money text-[26px]">{{ session.store?.name }}</h1>
      <div class="flex flex-col gap-2">
        <p class="font-bold">{{ first ? 'Type the PIN again' : 'Choose a 4-digit PIN' }}</p>
        <p class="text-sm">{{ first ? 'To make sure it’s right.' : 'Store keepers enter this to open the app.' }}</p>
      </div>
      <PinDots :count="pin.length" :error="bad" />
      <p class="min-h-5 text-sm font-bold text-danger" role="alert">{{ bad ? 'The PINs don’t match. Start again.' : err }}</p>
      <Keypad @key="key" />
    </div>
  </main>
</template>
