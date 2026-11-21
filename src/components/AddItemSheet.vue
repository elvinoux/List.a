<script setup>
import { ref, computed } from 'vue'
import Sheet from './Sheet.vue'
import Chip from './Chip.vue'
import TextInput from './TextInput.vue'
import AppButton from './AppButton.vue'
import ProductIcon from './ProductIcon.vue'
import { SHAPES, KINDS, BUNDLES, perPiece, pesoExact } from '../lib/format'
import { addItem, saveErrorText } from '../lib/data'
import { showToast } from '../lib/toast'
import { t } from '../lib/i18n'

const props = defineProps({ storeId: String })
const emit = defineEmits(['close'])
// unit: 'piece' | 'bundle'. size: 12 / 24 / 25 / 'custom'.
const f = ref({ name: '', kind: 'Food', shape: 'pack', qty: '', paid: '', unit: 'piece', size: 12, custom: '' })
const busy = ref(false), err = ref('')

const pieces = computed(() => f.value.unit === 'piece' ? 1 : f.value.size === 'custom' ? Math.floor(Number(f.value.custom)) : f.value.size)
const paid = computed(() => f.value.paid === '' ? null : Number(f.value.paid))
const paidOk = computed(() => paid.value === null || paid.value >= 0)
const piecesOk = computed(() => pieces.value >= 1 && pieces.value <= 9999)
// Cost of one piece: bundle price ÷ pieces in the bundle
const cost = computed(() => paid.value !== null && paidOk.value && piecesOk.value ? perPiece(paid.value, pieces.value) : null)
const ok = computed(() => f.value.name.trim().length > 1 && paidOk.value && (f.value.unit === 'piece' || piecesOk.value))

async function save() {
  busy.value = true; err.value = ''
  const buy = paid.value === null ? null : { unit: f.value.unit, pieces: pieces.value, paid: paid.value }
  try {
    await addItem({ storeId: props.storeId, name: f.value.name, kind: f.value.kind, shape: f.value.shape, qty: f.value.qty, cost: cost.value, buy })
    showToast(t('add.added', { name: f.value.name.trim() }))
    emit('close')
  } catch (e) { err.value = saveErrorText(e) } finally { busy.value = false }
}
</script>

<template>
  <Sheet :label="t('add.title')" @close="emit('close')">
    <h2 class="money text-center text-xl">{{ t('add.title') }}</h2>
    <form class="mt-2 flex flex-col gap-4" @submit.prevent="ok && !busy && save()">
      <TextInput id="ni-name" v-model="f.name" :label="t('add.name')" :placeholder="t('add.namePh')" autocomplete="off" />
      <fieldset>
        <legend class="text-sm font-semibold">{{ t('add.looks') }}</legend>
        <div class="mt-1.5 grid grid-cols-5 gap-2">
          <button v-for="s in SHAPES" :key="s" type="button" :aria-label="s" :aria-pressed="f.shape === s" @click="f.shape = s"
            :class="['flex min-h-14 items-center justify-center rounded-sm border bg-page transition-colors', f.shape === s ? 'border-ink bg-surface ring-2 ring-ink' : 'border-line']">
            <ProductIcon :shape="s" color="#8a8170" :size="40" />
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend class="text-sm font-semibold">{{ t('add.kind') }}</legend>
        <div class="mt-1.5 flex flex-wrap gap-2"><Chip v-for="k in KINDS" :key="k" :selected="f.kind === k" @click="f.kind = k">{{ t('cat.' + k) }}</Chip></div>
      </fieldset>

      <fieldset>
        <legend class="text-sm font-semibold">{{ t('add.bought') }}</legend>
        <div class="mt-1.5 grid grid-cols-2 gap-2">
          <Chip :selected="f.unit === 'piece'" @click="f.unit = 'piece'">{{ t('add.perPiece') }}</Chip>
          <Chip :selected="f.unit === 'bundle'" @click="f.unit = 'bundle'">{{ t('add.perBundle') }}</Chip>
        </div>
        <div v-if="f.unit === 'bundle'" class="mt-3">
          <p class="text-sm font-semibold">{{ t('add.piecesInBundle') }}</p>
          <div class="mt-1.5 flex flex-wrap gap-2">
            <Chip v-for="n in BUNDLES" :key="n" :selected="f.size === n" @click="f.size = n">{{ t('add.pcs', { n }) }}</Chip>
            <Chip :selected="f.size === 'custom'" @click="f.size = 'custom'">{{ t('add.custom') }}</Chip>
          </div>
          <TextInput v-if="f.size === 'custom'" id="ni-custom" v-model="f.custom" :label="t('add.howManyPcs')" inputmode="numeric" :placeholder="t('add.customPh')" class="mt-3" />
        </div>
      </fieldset>

      <div>
        <TextInput id="ni-paid" v-model="f.paid" :label="f.unit === 'bundle' ? t('add.costBundle') : t('add.costPiece')" inputmode="decimal" placeholder="0" />
        <p v-if="!paidOk" class="mt-1.5 text-sm font-semibold text-danger">{{ t('add.notNumber') }}</p>
        <p v-else-if="f.unit === 'bundle' && cost !== null" class="mt-1.5 rounded-sm bg-sunken px-3 py-2 text-sm font-semibold">
          {{ t('add.perPieceCalc', { paid: pesoExact(paid), n: pieces }) }} <b class="text-ink">{{ t('add.perPieceResult', { cost: pesoExact(cost) }) }}</b>
        </p>
      </div>

      <TextInput id="ni-qty" v-model="f.qty" :label="t('add.onShelf')" inputmode="numeric" placeholder="0" />
      <p class="text-sm text-mute">{{ t('add.ownerPrice') }}</p>
      <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
      <div class="grid grid-cols-[1fr_2fr] gap-2.5">
        <AppButton variant="secondary" @click="emit('close')">{{ t('common.cancel') }}</AppButton>
        <AppButton type="submit" :disabled="!ok || busy">{{ busy ? t('add.adding') : t('add.save') }}</AppButton>
      </div>
    </form>
  </Sheet>
</template>
