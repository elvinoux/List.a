<script setup>
import { ref, computed } from 'vue'
import { session } from '../../lib/session'
import { sd, todayTotal, todayExpenses } from '../../lib/storeData'
import { peso, pesoExact, time, newId } from '../../lib/format'
import { addExpense, voidExpense, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import { t } from '../../lib/i18n'
import AppButton from '../../components/AppButton.vue'
import Sheet from '../../components/Sheet.vue'
import Chip from '../../components/Chip.vue'
import TextInput from '../../components/TextInput.vue'

// ---- List
const asking = ref(null), busy = ref(false)
async function doVoid(x) {
  busy.value = true
  try { await voidExpense(x.id); asking.value = null; showToast(t('exp.voided', { name: x.name })) }
  catch (e) { showToast(saveErrorText(e), { error: true }) }
  finally { busy.value = false }
}

// ---- Add sheet
const quick = ['exp.q1', 'exp.q2', 'exp.q3', 'exp.q4', 'exp.q5', 'exp.q6']
const open = ref(false), f = ref({ name: '', amount: '', reason: '' }), expenseId = ref(''), saving = ref(false), err = ref('')
const amount = computed(() => Number(f.value.amount))
const amountOk = computed(() => f.value.amount !== '' && amount.value > 0 && amount.value <= 1000000)
const ok = computed(() => f.value.name.trim().length > 0 && amountOk.value)
function start() { f.value = { name: '', amount: '', reason: '' }; expenseId.value = newId(); err.value = ''; open.value = true }
async function save() {
  if (!ok.value || saving.value) return
  saving.value = true; err.value = ''
  const amt = Math.round(amount.value * 100) / 100
  try {
    await addExpense({ expenseId: expenseId.value, storeId: session.user.uid, name: f.value.name, amount: amt, reason: f.value.reason })
    open.value = false
    showToast(t('exp.saved', { name: f.value.name.trim(), amount: pesoExact(amt) }))
  } catch (e) { err.value = saveErrorText(e) } // same expenseId on retry: can't double-count
  finally { saving.value = false }
}
</script>

<template>
  <section class="px-4 pt-4 pb-[96px]">
    <h1 class="money text-[26px]">{{ t('exp.title') }}</h1>
    <p class="mt-1.5 text-mute">{{ t('exp.sub') }}</p>

    <!-- Sales − expenses = what should be left in the drawer -->
    <div class="mt-3 surface-card grid grid-cols-3 divide-x divide-line text-center">
      <div class="px-2 py-3"><p class="text-xs font-semibold text-mute">{{ t('exp.sales') }}</p><p class="money mt-1 text-lg">{{ peso(todayTotal) }}</p></div>
      <div class="px-2 py-3"><p class="text-xs font-semibold text-mute">{{ t('exp.spent') }}</p><p class="money mt-1 text-lg text-danger">−{{ peso(todayExpenses) }}</p></div>
      <div class="px-2 py-3"><p class="text-xs font-semibold text-mute">{{ t('exp.net') }}</p><p class="money mt-1 text-lg">{{ peso(todayTotal - todayExpenses) }}</p></div>
    </div>

    <p v-if="!sd.expenses.length" class="py-8 text-center text-mute">{{ t('exp.empty') }}</p>
    <ul class="mt-2">
      <li v-for="x in sd.expenses" :key="x.id" class="flex flex-col gap-1.5 border-b border-line py-3">
        <div class="flex items-start gap-3">
          <div class="min-w-0 flex-1">
            <b :class="['block truncate', x.void && 'line-through opacity-60']">{{ x.name }}</b>
            <p v-if="x.reason" :class="['text-sm', x.void ? 'text-mute line-through' : 'text-ink/80']">{{ x.reason }}</p>
            <span class="text-sm text-mute">{{ time(x.at?.toDate()) }}</span>
          </div>
          <span :class="['money text-xl', x.void && 'line-through opacity-60']">{{ pesoExact(x.amount) }}</span>
        </div>
        <div class="flex items-center justify-end gap-2">
          <span v-if="x.void" class="text-sm font-bold text-danger">{{ t('common.voidedAt', { time: time(x.voidAt?.toDate()) }) }}</span>
          <template v-else-if="asking === x.id">
            <span class="font-bold">{{ t('exp.voidQ') }}</span>
            <AppButton size="sm" variant="secondary" @click="asking = null">{{ t('common.keep') }}</AppButton>
            <AppButton size="sm" variant="danger" :disabled="busy" @click="doVoid(x)">{{ t('common.void') }}</AppButton>
          </template>
          <AppButton v-else size="sm" variant="secondary" @click="asking = x.id">{{ t('common.void') }}</AppButton>
        </div>
      </li>
    </ul>

    <div class="pointer-events-none fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-10">
      <div class="mx-auto flex max-w-[480px] justify-end">
        <button type="button" @click="start"
          class="pointer-events-auto mr-4 mb-4 inline-flex min-h-12 items-center gap-1.5 rounded-full bg-sign px-5 text-base font-bold text-ink shadow-[var(--shadow-float)] transition active:scale-[.97]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
          {{ t('exp.add') }}
        </button>
      </div>
    </div>

    <Sheet v-if="open" :label="t('exp.sheetTitle')" @close="open = false">
      <h2 class="money text-center text-xl">{{ t('exp.sheetTitle') }}</h2>
      <form class="mt-2 flex flex-col gap-4" @submit.prevent="save">
        <div>
          <TextInput id="ex-name" v-model="f.name" :label="t('exp.name')" :placeholder="t('exp.namePh')" autocomplete="off" />
          <div class="mt-2 flex flex-wrap gap-2">
            <Chip v-for="k in quick" :key="k" :selected="f.name === t(k)" @click="f.name = t(k)">{{ t(k) }}</Chip>
          </div>
        </div>
        <div>
          <TextInput id="ex-amount" v-model="f.amount" :label="t('exp.amount')" inputmode="decimal" placeholder="0" />
          <p v-if="f.amount !== '' && !amountOk" class="mt-1.5 text-sm font-semibold text-danger">{{ t('exp.notNumber') }}</p>
        </div>
        <label for="ex-reason" class="block text-sm font-semibold">
          {{ t('exp.reason') }}
          <textarea id="ex-reason" v-model="f.reason" rows="2" maxlength="300" :placeholder="t('exp.reasonPh')"
            class="field mt-1.5 block w-full resize-none px-4 py-3 text-[17px] font-normal" />
        </label>
        <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
        <div class="grid grid-cols-[1fr_2fr] gap-2.5">
          <AppButton variant="secondary" @click="open = false">{{ t('common.cancel') }}</AppButton>
          <AppButton type="submit" :disabled="!ok || saving">{{ saving ? t('common.saving') : err ? t('common.tryAgain') : t('exp.save') }}</AppButton>
        </div>
      </form>
    </Sheet>
  </section>
</template>
