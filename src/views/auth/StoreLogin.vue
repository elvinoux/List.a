<script setup>
import { ref, computed } from 'vue'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../firebase'
import BrandMark from '../../components/BrandMark.vue'
import AppButton from '../../components/AppButton.vue'
import TextInput from '../../components/TextInput.vue'

const email = ref(''), pw = ref(''), busy = ref(false), err = ref('')
const ok = computed(() => /.+@.+\..+/.test(email.value) && pw.value.length >= 6)
async function go() {
  busy.value = true; err.value = ''
  try { await signInWithEmailAndPassword(auth, email.value.trim(), pw.value) }
  catch (e) {
    const wrong = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email', 'auth/invalid-login-credentials']
    err.value = wrong.includes(e.code) ? 'Wrong email or password.'
      : e.code === 'auth/too-many-requests' ? 'Too many tries. Wait a minute, then try again.'
      : e.code === 'auth/user-disabled' ? 'This store login is turned off. Ask the owner.'
      : e.code === 'auth/network-request-failed' ? 'Could not log in. Check your signal and try again.'
      : `Could not log in (${e.code || 'unknown error'}).`
  }
  finally { busy.value = false }
}
</script>

<template>
  <main class="mx-auto flex min-h-full max-w-[480px] flex-col gap-4 px-4 pt-14 pb-8">
    <BrandMark />
    <h1 class="money text-[26px]">Log in this phone</h1>
    <p class="text-mute">Use the store email and password. You do this once.</p>
    <form class="flex flex-1 flex-col gap-4" @submit.prevent="ok && !busy && go()">
      <TextInput id="li-email" v-model="email" label="Store email" type="email" autocomplete="username" />
      <TextInput id="li-pw" v-model="pw" label="Password" type="password" autocomplete="current-password" />
      <div class="flex-1" />
      <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
      <AppButton type="submit" block :disabled="!ok || busy">{{ busy ? 'Logging in…' : 'Log in this phone' }}</AppButton>
      <p class="text-sm font-semibold text-mute">Forgot the password? Ask the owner.</p>
      <router-link to="/store/signup" class="min-h-11 content-center text-center font-bold underline">New store? Create a store login</router-link>
    </form>
  </main>
</template>
