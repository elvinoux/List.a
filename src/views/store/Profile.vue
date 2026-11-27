<script setup>
import { computed } from 'vue'
import { session } from '../../lib/session'
import { t, lang, setLang } from '../../lib/i18n'
import AppButton from '../../components/AppButton.vue'
import OwnerSwitch from '../../components/OwnerSwitch.vue'

const since = computed(() => session.store?.createdAt?.toDate().toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }))
const rows = computed(() => [
  { label: t('profile.name'), value: session.store?.name },
  { label: t('profile.email'), value: session.user?.email || session.store?.email },
  { label: t('profile.status'), value: session.store?.approved ? t('profile.approved') : t('profile.waiting'), ok: session.store?.approved },
  { label: t('profile.setUp'), value: since.value }
].filter(r => r.value))
// Each language is written in its own words so anyone can find theirs.
const langs = [{ id: 'en', name: 'English', sub: 'English' }, { id: 'ceb', name: 'Cebuano', sub: 'Binisaya' }]

const lock = () => (session.unlocked = false)
</script>

<template>
  <section class="px-4 pt-4 pb-6">
    <h1 class="money text-[26px]">{{ t('profile.title') }}</h1>
    <p class="mt-1.5 text-mute">{{ t('profile.sub') }}</p>

    <dl class="mt-3 surface-card overflow-hidden">
      <div v-for="r in rows" :key="r.label" class="flex flex-col gap-0.5 border-b border-line px-4 py-3 last:border-b-0">
        <dt class="text-sm font-semibold text-mute">{{ r.label }}</dt>
        <dd :class="['break-words font-bold', r.ok === true && 'text-go', r.ok === false && 'text-warn']">{{ r.value }}</dd>
      </div>
    </dl>

    <fieldset class="mt-5 surface-card p-4">
      <legend class="sr-only">{{ t('profile.language') }}</legend>
      <div class="flex items-center gap-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18" /></svg>
        <p class="font-bold">{{ t('profile.language') }}</p>
      </div>
      <p class="mt-1 text-sm text-mute">{{ t('profile.languageSub') }}</p>
      <div class="mt-3 grid grid-cols-2 gap-2">
        <button v-for="l in langs" :key="l.id" type="button" :aria-pressed="lang === l.id" @click="setLang(l.id)"
          :class="['flex min-h-16 flex-col items-center justify-center rounded-md border px-3 transition-colors',
            lang === l.id ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink']">
          <span class="font-bold">{{ l.name }}</span>
          <span :class="['text-xs', lang === l.id ? 'text-white/75' : 'text-mute']">{{ l.sub }}</span>
        </button>
      </div>
    </fieldset>

    <div class="mt-5 surface-card flex flex-col gap-2 p-4">
      <AppButton block @click="lock">{{ t('profile.lock') }}</AppButton>
      <p class="text-sm text-mute">{{ t('profile.lockNote') }}</p>
    </div>
    <p class="mt-4 px-1 text-sm text-mute">{{ t('profile.newPhone') }}</p>
    <OwnerSwitch class="mt-4" />
  </section>
</template>
