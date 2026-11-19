<script setup>
import { ref } from 'vue'
import { session } from '../../lib/session'
import { hashPin } from '../../lib/pin'
import Keypad from '../../components/Keypad.vue'
import PinDots from '../../components/PinDots.vue'

const pin = ref(''), bad = ref(false)
async function key(k) {
  if (k === 'del') { pin.value = pin.value.slice(0, -1); return }
  if (pin.value.length >= 4) return
  bad.value = false; pin.value += k
  if (pin.value.length < 4) return
  const ok = (await hashPin(session.user.uid, pin.value)) === session.store?.pinHash
  pin.value = ''
  if (ok) session.unlocked = true
  else bad.value = true
}
</script>

<template>
  <main class="flex min-h-full flex-col items-center justify-center gap-4 bg-white px-4 py-10 text-center">
    <img src="/icon.svg" alt="" width="56" height="56" />
    <h1 class="money text-[28px]">{{ session.store?.name }}</h1>
    <p class="font-bold">Enter 4-digit PIN</p>
    <PinDots :count="pin.length" :error="bad" />
    <p class="min-h-6 font-bold text-danger" role="alert">{{ bad ? 'Wrong PIN. Try again.' : '' }}</p>
    <Keypad @key="key" />
  </main>
</template>
