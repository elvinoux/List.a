<script setup>
import { ref } from 'vue'
import { signInAsOwner, ownerSignInError } from '../lib/ownerSignIn'
import { t } from '../lib/i18n'

// For the owner holding a store phone. The store stays logged in unless the owner's
// Google account is used.
const busy = ref(false), err = ref('')
async function go() {
  busy.value = true; err.value = ''
  try { await signInAsOwner() }
  catch (e) { err.value = ownerSignInError(e) }
  finally { busy.value = false }
}
</script>

<template>
  <div class="flex flex-col items-center gap-1 text-center">
    <button type="button" :disabled="busy" @click="go" class="min-h-11 px-3 text-sm font-semibold underline underline-offset-2 disabled:opacity-50">
      {{ busy ? t('owner.opening') : t('owner.switch') }}
    </button>
    <p v-if="err" class="max-w-[300px] text-sm font-semibold text-danger" role="alert">{{ err }}</p>
  </div>
</template>
