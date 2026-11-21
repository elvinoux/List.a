<script setup>
import TabBar from '../components/TabBar.vue'
import SignHeader from '../components/SignHeader.vue'
import { computed } from 'vue'
import { sumTotals } from '../lib/ownerData'
import { dayKey, peso } from '../lib/format'

// Net = sales − expenses
const today = computed(() => sumTotals({ from: dayKey(), to: dayKey() }).net)
const yday = computed(() => { const d = new Date(); d.setDate(d.getDate() - 1); const k = dayKey(d); return sumTotals({ from: k, to: k }).net })
const tabs = [{ to: '/owner/metrics', label: 'Metrics', icon: 'metrics' }, { to: '/owner/stocks', label: 'Stocks', icon: 'restock' }, { to: '/owner/profile', label: 'Profile', icon: 'profile' }]
</script>

<template>
  <div class="mx-auto min-h-full max-w-[480px] pb-[96px]">
    <SignHeader mode="owner" label="All stores" name="Net today" :sub="`Yesterday ${peso(yday)}`" :amount="peso(today)" />
    <router-view />
    <TabBar :tabs="tabs" />
  </div>
</template>
