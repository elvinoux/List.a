<script setup>
import { ref } from 'vue'
import { session } from '../../lib/session'
import { hashPin } from '../../lib/pin'
import { t } from '../../lib/i18n'
import Keypad from '../../components/Keypad.vue'
import PinDots from '../../components/PinDots.vue'
import OwnerSwitch from '../../components/OwnerSwitch.vue'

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
  <main class="flex min-h-full bg-page p-4">
    <div class="mx-auto flex w-full max-w-[480px] flex-col items-center justify-center gap-3 rounded-[28px] bg-sign px-4 py-10 text-center">
      <h1 class="money text-[26px]">{{ session.store?.name }}</h1>
      <p class="font-bold">{{ t('pin.enter') }}</p>
      <PinDots :count="pin.length" :error="bad" />
      <p class="min-h-5 text-sm font-bold text-danger" role="alert">{{ bad ? t('pin.wrong') : '' }}</p>
      <Keypad @key="key" />
      <OwnerSwitch class="mt-3" />
    </div>
  </main>
</template>
