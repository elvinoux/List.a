<script setup>
import { ref, computed } from 'vue'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../firebase'
import { session } from '../../lib/session'
import { createStoreDoc } from '../../lib/data'
import BrandMark from '../../components/BrandMark.vue'
import AppButton from '../../components/AppButton.vue'
import TextInput from '../../components/TextInput.vue'

const f = ref({ name: '', email: session.user?.email || '', pw: '', pw2: '' })
const busy = ref(false), err = ref('')
const signedIn = computed(() => !!session.user) // logged in but no store doc yet
const ok = computed(() => f.value.name.trim() && (signedIn.value || (/.+@.+\..+/.test(f.value.email) && f.value.pw.length >= 6 && f.value.pw === f.value.pw2)))

async function go() {
  busy.value = true; err.value = ''
  try {
    let uid = session.user?.uid
    if (!uid) uid = (await createUserWithEmailAndPassword(auth, f.value.email.trim(), f.value.pw)).user.uid
    await createStoreDoc(uid, { name: f.value.name, email: f.value.email.trim() })
  } catch (e) {
    err.value = e.code === 'auth/email-already-in-use' ? 'That email already has a store login. Log in instead.'
      : e.code === 'auth/weak-password' ? 'Use at least 6 characters.'
      : 'Not created. Check your signal and try again.'
  } finally { busy.value = false }
}
</script>

<template>
  <main class="mx-auto flex min-h-full max-w-[480px] flex-col gap-4 px-4 pt-14 pb-8">
    <BrandMark />
    <h1 class="money text-[26px]">Create the store login</h1>
    <form class="flex flex-1 flex-col gap-4" @submit.prevent="ok && !busy && go()">
      <TextInput id="su-name" v-model="f.name" label="Store name" placeholder="Samal stall" autocomplete="organization" />
      <template v-if="!signedIn">
        <TextInput id="su-email" v-model="f.email" label="Store email" type="email" autocomplete="username" />
        <TextInput id="su-pw" v-model="f.pw" label="Password" type="password" autocomplete="new-password" />
        <TextInput id="su-pw2" v-model="f.pw2" label="Type the password again" type="password" autocomplete="new-password" />
        <p v-if="f.pw2 && f.pw !== f.pw2" class="text-sm font-semibold text-danger">The passwords don’t match.</p>
      </template>
      <div class="flex-1" />
      <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
      <AppButton type="submit" block :disabled="!ok || busy">{{ busy ? 'Creating…' : 'Create store login' }}</AppButton>
      <router-link v-if="!signedIn" to="/store/login" class="min-h-11 content-center text-center font-bold underline">Already have a store login? Log in</router-link>
    </form>
  </main>
</template>
