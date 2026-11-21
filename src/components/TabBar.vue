<script setup>
defineProps({ tabs: { type: Array, required: true } }) // [{ to, label, icon }]
</script>

<template>
  <nav class="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface/90 pb-safe backdrop-blur-xl">
    <div class="mx-auto grid max-w-[480px] px-2" :style="{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0,1fr))` }">
      <router-link v-for="t in tabs" :key="t.to" :to="t.to" custom v-slot="{ navigate, isActive, href }">
        <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
          :class="['flex min-h-[68px] flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors', isActive ? 'text-ink' : 'text-mute']">
          <span :class="['flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200', isActive && 'bg-sign-soft']">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="isActive ? 2.2 : 1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <template v-if="t.icon === 'sell'"><path d="M3 4h2l2.4 11h11L21 7H6.2" /><circle cx="9" cy="19.5" r="1.6" /><circle cx="17" cy="19.5" r="1.6" /></template>
              <template v-else-if="t.icon === 'restock'"><path d="M3 8l9-5 9 5v8l-9 5-9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></template>
              <template v-else-if="t.icon === 'today'"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></template>
              <template v-else-if="t.icon === 'profile'"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></template>
              <template v-else-if="t.icon === 'expense'"><rect x="3" y="6" width="18" height="14" rx="2.5" /><path d="M3 10h18" /><path d="M7 3.5h10" /><circle cx="16" cy="15" r="1.3" /></template>
            <template v-else-if="t.icon === 'metrics'"><path d="M4 20h16" /><path d="M7 16v-4M12 16V7M17 16v-6" /><path d="M5 9l5-4 4 3 5-4" /></template>
            </svg>
          </span>
          {{ t.label }}
        </a>
      </router-link>
    </div>
  </nav>
</template>
