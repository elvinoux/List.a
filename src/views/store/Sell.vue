<script setup>
import { ref, computed } from 'vue'
import { session } from '../../lib/session'
import { sd, leftOf } from '../../lib/storeData'
import { peso, newId } from '../../lib/format'
import { recordSale, voidSale, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import { t } from '../../lib/i18n'
import ProductTile from '../../components/ProductTile.vue'
import ProductIcon from '../../components/ProductIcon.vue'
import CategoryChips from '../../components/CategoryChips.vue'
import Sheet from '../../components/Sheet.vue'
import Stepper from '../../components/Stepper.vue'
import AppButton from '../../components/AppButton.vue'

const cat = ref('All')
const shown = computed(() => sd.items.filter(i => cat.value === 'All' || i.kind === cat.value))
const pick = ref(null), qty = ref(1), saleId = ref(''), busy = ref(false), err = ref('')

function open(item) { pick.value = item; qty.value = 1; saleId.value = newId(); err.value = '' }
async function save() {
  if (busy.value) return
  busy.value = true; err.value = ''
  const item = pick.value, id = saleId.value, q = qty.value
  try {
    await recordSale({ saleId: id, storeId: session.user.uid, item, qty: q })
    pick.value = null
    showToast(t('sell.saved', { name: item.name, n: q, amount: peso(q * item.price) }), {
      undo: async () => { try { await voidSale(id); showToast(t('sell.undone')) } catch (e) { showToast(saveErrorText(e), { error: true }) } }
    })
  } catch (e) { err.value = saveErrorText(e) } // same saleId on retry: can't double-count
  finally { busy.value = false }
}
</script>

<template>
  <section>
    <div class="px-4 pt-4">
      <h1 class="money text-[26px]">{{ t('sell.title') }}</h1>
      <p class="mt-1.5 text-mute">{{ t('sell.sub') }}</p>
    </div>
    <CategoryChips v-model="cat" />
    <p v-if="sd.loaded && !shown.length" class="px-4 py-8 text-center text-mute">{{ t('sell.empty') }}</p>
    <div class="grid grid-cols-2 gap-2.5 px-4 pt-3 pb-4 min-[420px]:grid-cols-3">
      <ProductTile v-for="it in shown" :key="it.id" :item="it" :left="leftOf(it.id)" @pick="open" />
    </div>

    <Sheet v-if="pick" :label="pick.name" @close="pick = null">
      <div class="flex flex-col items-center gap-1 text-center">
        <ProductIcon :shape="pick.shape" :color="pick.color" :size="84" />
        <h2 class="money text-[26px]">{{ pick.name }}</h2>
        <p class="text-sm font-semibold text-mute">{{ t('sell.each', { price: peso(pick.price), n: leftOf(pick.id) }) }}</p>
        <p class="mt-3 font-bold">{{ t('sell.howMany') }}</p>
        <Stepper v-model="qty" :min="1" :label="pick.name" class="my-2" />
        <p class="money text-[30px]">{{ t('sell.total', { amount: peso(qty * pick.price) }) }}</p>
        <p v-if="qty > leftOf(pick.id)" class="font-semibold text-warn">{{ t('sell.overStock', { n: leftOf(pick.id) }) }}</p>
        <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
      </div>
      <div class="mt-4 flex flex-col gap-2.5">
        <AppButton block :disabled="busy" @click="save">{{ busy ? t('common.saving') : err ? t('common.tryAgain') : t('sell.save') }}</AppButton>
        <AppButton block variant="secondary" @click="pick = null">{{ t('common.cancel') }}</AppButton>
      </div>
    </Sheet>
  </section>
</template>
