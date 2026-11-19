<script setup>
import { ref } from 'vue'
import { signInWithPopup, signOut } from 'firebase/auth'
import { auth, google, OWNER_EMAIL } from '../../firebase'
import BrandMark from '../../components/BrandMark.vue'
import AppButton from '../../components/AppButton.vue'

const busy = ref(false), err = ref('')
async function go() {
  busy.value = true; err.value = ''
  try {
    const { user } = await signInWithPopup(auth, google)
    if ((user.email || '').toLowerCase() !== OWNER_EMAIL) {
      await signOut(auth)
      err.value = 'This Google account is not the owner.'
    }
  } catch (e) {
    if (e.code !== 'auth/popup-closed-by-user') err.value = 'Could not sign in. Check your signal and try again.'
  } finally { busy.value = false }
}
</script>

<template>
  <main class="mx-auto flex min-h-full max-w-[480px] flex-col gap-4 px-4 pt-14 pb-8">
    <BrandMark sub="Owner view" />
    <div class="flex-1" />
    <AppButton block variant="secondary" :disabled="busy" @click="go">{{ busy ? 'Opening Google…' : 'Continue with Google' }}</AppButton>
    <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
    <p class="text-sm font-semibold text-mute">Only your Google account can open the owner view.</p>
    <router-link to="/welcome" class="min-h-11 content-center text-center font-bold underline">Back</router-link>
  </main>
</template>
