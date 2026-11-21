<script setup>
import { session, logOut } from '../../lib/session'
import { t } from '../../lib/i18n'
import BrandMark from '../../components/BrandMark.vue'
import AppButton from '../../components/AppButton.vue'
</script>

<template>
  <main class="mx-auto flex min-h-full max-w-[480px] flex-col gap-4 px-4 pt-14 pb-8">
    <BrandMark />
    <div class="flex-1" />
    <section class="surface-card p-4">
      <h1 class="money text-xl">{{ t('wait.title') }}</h1>
      <p class="mt-2 text-mute">{{ t('wait.body', { name: session.store?.name }) }}</p>
    </section>
    <div class="flex-1" />
    <AppButton block variant="secondary" @click="logOut">{{ t('wait.logout') }}</AppButton>
  </main>
</template>
