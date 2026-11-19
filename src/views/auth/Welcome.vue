<script setup>
import BrandMark from '../../components/BrandMark.vue'
import AppButton from '../../components/AppButton.vue'
</script>

<template>
  <main class="mx-auto flex min-h-full max-w-[480px] flex-col gap-4 px-4 pt-14 pb-8">
    <BrandMark sub="Every sale, on the list." />
    <div class="flex-1" />
    <h1 class="money text-[26px]">Who is this phone for?</h1>
    <AppButton block @click="$router.push('/store/login')">A store</AppButton>
    <AppButton block variant="secondary" @click="$router.push('/owner/login')">I’m the owner</AppButton>
  </main>
</template>
