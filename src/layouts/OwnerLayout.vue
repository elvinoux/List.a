<script setup>
import TabBar from '../components/TabBar.vue'
import SignHeader from '../components/SignHeader.vue'
import { computed } from 'vue'
import { sumTotals } from '../lib/ownerData'
import { dayKey, peso } from '../lib/format'

const today = computed(() => sumTotals({ from: dayKey(), to: dayKey() }).sales)
const yday = computed(() => { const d = new Date(); d.setDate(d.getDate() - 1); const k = dayKey(d); return sumTotals({ from: k, to: k }).sales })
const tabs = [{ to: '/owner/metrics', label: 'Metrics', icon: 'metrics' }, { to: '/owner/stocks', label: 'Stocks', icon: 'restock' }, { to: '/owner/profile', label: 'Profile', icon: 'profile' }]
</script>

<template>
  <div class="mx-auto min-h-full max-w-[480px] pb-[96px]">
    <SignHeader mode="owner" label="All stores" name="Today" :sub="`Yesterday ${peso(yday)}`" :amount="peso(today)" />
    <router-view />
    <TabBar :tabs="tabs" />
  </div>
</template>
