<script setup>
import { session, logOut } from '../../lib/session'
import BrandMark from '../../components/BrandMark.vue'
import AppButton from '../../components/AppButton.vue'
</script>

<template>
  <main class="mx-auto flex min-h-full max-w-[480px] flex-col gap-4 px-4 pt-14 pb-8">
    <BrandMark />
    <div class="flex-1" />
    <section class="rounded-lg border-2 border-line bg-surface p-4">
      <h1 class="money text-xl">Waiting for the owner</h1>
      <p class="mt-2 text-mute">{{ session.store?.name }} is set up. Ask the owner to approve this phone in List.a. This screen updates by itself.</p>
    </section>
    <div class="flex-1" />
    <AppButton block variant="secondary" @click="logOut">Log out</AppButton>
  </main>
</template>
