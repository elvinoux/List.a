<script setup>
import { ref } from 'vue'
import { session } from '../../lib/session'
import { signInAsOwner, ownerSignInError } from '../../lib/ownerSignIn'
import BrandMark from '../../components/BrandMark.vue'
import AppButton from '../../components/AppButton.vue'

const busy = ref(false), err = ref('')
async function go() {
  busy.value = true; err.value = ''
  try { await signInAsOwner() } // the app moves to the owner view by itself
  catch (e) { err.value = ownerSignInError(e) }
  finally { busy.value = false }
}
</script>

<template>
  <main class="mx-auto flex min-h-full max-w-[480px] flex-col gap-4 px-4 pt-14 pb-8">
    <BrandMark sub="Owner view" />
    <div class="flex-1" />
    <AppButton block variant="secondary" :disabled="busy" @click="go">{{ busy ? 'Opening Google…' : 'Continue with Google' }}</AppButton>
    <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
    <p class="text-sm font-semibold text-mute">Only your Google account can open the owner view.</p>
    <p v-if="session.role === 'store'" class="rounded-sm bg-sunken px-3 py-2 text-sm">This phone is logged in as <b>{{ session.store?.name || session.user?.email }}</b>. It stays logged in as the store unless you sign in with the owner account.</p>
    <router-link :to="session.user ? '/' : '/welcome'" class="min-h-11 content-center text-center font-bold underline">{{ session.role === 'store' ? 'Back to the store' : 'Back' }}</router-link>
  </main>
</template>
