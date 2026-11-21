<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { session } from '../lib/session'
import { todayTotal, todayExpenses } from '../lib/storeData'
import { peso } from '../lib/format'
import { t } from '../lib/i18n'
import TabBar from '../components/TabBar.vue'
import SignHeader from '../components/SignHeader.vue'
import { restockCount } from '../views/store/restockState'

const route = useRoute()
const restock = computed(() => route.path === '/restock')
const expenses = computed(() => route.path === '/expenses')
const tabs = computed(() => [
  { to: '/sell', label: t('tab.sell'), icon: 'sell' }, { to: '/restock', label: t('tab.restock'), icon: 'restock' },
  { to: '/today', label: t('tab.today'), icon: 'today' }, { to: '/expenses', label: t('tab.expenses'), icon: 'expense' },
  { to: '/profile', label: t('tab.profile'), icon: 'profile' }
])
const lock = () => (session.unlocked = false)
</script>

<template>
  <div class="mx-auto min-h-full max-w-[480px] pb-[96px]">
    <SignHeader v-if="restock" mode="restock" :label="t('head.restockFor')" :name="session.store?.name" :sub="t('head.piecesToAdd')" :amount="restockCount" />
    <SignHeader v-else mode="sell" :label="t('head.store')" :name="session.store?.name"
      :sub="expenses ? t('head.expensesToday') : t('head.salesToday')" :amount="peso(expenses ? todayExpenses : todayTotal)">
      <template #label><button type="button" @click="lock" class="ml-2 min-h-8 rounded-full bg-ink/10 px-3 align-middle text-xs font-bold normal-case tracking-normal">{{ t('head.lock') }}</button></template>
    </SignHeader>
    <router-view />
    <TabBar :tabs="tabs" />
  </div>
</template>
