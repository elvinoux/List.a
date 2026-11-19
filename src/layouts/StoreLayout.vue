<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { session } from '../lib/session'
import { todayTotal } from '../lib/storeData'
import { peso } from '../lib/format'
import TabBar from '../components/TabBar.vue'
import SignHeader from '../components/SignHeader.vue'
import { restockCount } from '../views/store/restockState'

const route = useRoute()
const restock = computed(() => route.path === '/restock')
const tabs = [{ to: '/sell', label: 'Sell', icon: 'sell' }, { to: '/restock', label: 'Restock', icon: 'restock' }, { to: '/today', label: 'Today', icon: 'today' }, { to: '/profile', label: 'Profile', icon: 'profile' }]
const lock = () => (session.unlocked = false)
</script>

<template>
  <div class="mx-auto min-h-full max-w-[480px] pb-[96px]">
    <SignHeader v-if="restock" mode="restock" label="Restock for" :name="session.store?.name" sub="Pieces to add" :amount="restockCount" />
    <SignHeader v-else mode="sell" label="Store" :name="session.store?.name" sub="Sales today" :amount="peso(todayTotal)">
      <template #label><button type="button" @click="lock" class="ml-2 min-h-8 rounded-full bg-ink/10 px-3 align-middle text-xs font-bold normal-case tracking-normal">Lock</button></template>
    </SignHeader>
    <router-view />
    <TabBar :tabs="tabs" />
  </div>
</template>
