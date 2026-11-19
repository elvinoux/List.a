<script setup>
import { ref, computed } from 'vue'
import { session } from '../../lib/session'
import { sd, leftOf } from '../../lib/storeData'
import { peso, newId } from '../../lib/format'
import { recordSale, voidSale, saveErrorText } from '../../lib/data'
import { showToast } from '../../lib/toast'
import ProductTile from '../../components/ProductTile.vue'
import ProductIcon from '../../components/ProductIcon.vue'
import CategoryChips from '../../components/CategoryChips.vue'
import Sheet from '../../components/Sheet.vue'
import Stepper from '../../components/Stepper.vue'
import AppButton from '../../components/AppButton.vue'
import AddItemSheet from '../../components/AddItemSheet.vue'

const cat = ref('All')
const shown = computed(() => sd.items.filter(i => cat.value === 'All' || i.kind === cat.value))
const pick = ref(null), qty = ref(1), saleId = ref(''), busy = ref(false), err = ref(''), adding = ref(false)

function open(item) { pick.value = item; qty.value = 1; saleId.value = newId(); err.value = '' }
async function save() {
  if (busy.value) return
  busy.value = true; err.value = ''
  const item = pick.value, id = saleId.value, q = qty.value
  try {
    await recordSale({ saleId: id, storeId: session.user.uid, item, qty: q })
    pick.value = null
    showToast(`Saved: ${item.name} × ${q}, ${peso(q * item.price)}`, {
      undo: async () => { try { await voidSale(id); showToast('Undone. It shows as voided.') } catch (e) { showToast(saveErrorText(e), { error: true }) } }
    })
  } catch (e) { err.value = saveErrorText(e) } // same saleId on retry: can't double-count
  finally { busy.value = false }
}
</script>

<template>
  <section>
    <div class="px-4 pt-4">
      <h1 class="money text-[26px]">What did they buy?</h1>
      <p class="text-mute">Tap the item.</p>
    </div>
    <CategoryChips v-model="cat" />
    <p v-if="sd.loaded && !shown.length" class="px-4 py-8 text-center text-mute">No items here yet.</p>
    <div class="grid grid-cols-2 gap-2.5 px-4 pt-3 pb-24 min-[420px]:grid-cols-3">
      <ProductTile v-for="it in shown" :key="it.id" :item="it" :left="leftOf(it.id)" @pick="open" />
    </div>
    <button type="button" @click="adding = true"
      class="fixed right-4 bottom-[88px] z-10 min-h-12 rounded-full bg-sign px-5 font-bold text-ink shadow-[0_4px_14px_rgb(0_0_0/.18)]">+ Item not in the list</button>

    <Sheet v-if="pick" :label="pick.name" @close="pick = null">
      <div class="flex flex-col items-center gap-1 text-center">
        <ProductIcon :shape="pick.shape" :color="pick.color" :size="84" />
        <h2 class="money text-[26px]">{{ pick.name }}</h2>
        <p class="text-sm font-semibold text-mute">{{ peso(pick.price) }} each · {{ leftOf(pick.id) }} left on shelf</p>
        <p class="mt-3 font-bold">How many?</p>
        <Stepper v-model="qty" :min="1" :label="pick.name" class="my-2" />
        <p class="money text-[30px]">Total {{ peso(qty * pick.price) }}</p>
        <p v-if="qty > leftOf(pick.id)" class="font-semibold text-warn">The app says only {{ leftOf(pick.id) }} left. Save anyway if it’s really on the shelf.</p>
        <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
      </div>
      <div class="mt-4 flex flex-col gap-2.5">
        <AppButton block :disabled="busy" @click="save">{{ busy ? 'Saving…' : err ? 'Try again' : 'Save sale' }}</AppButton>
        <AppButton block variant="secondary" @click="pick = null">Cancel</AppButton>
      </div>
    </Sheet>
    <AddItemSheet v-if="adding" :store-id="session.user.uid" @close="adding = false" />
  </section>
</template>
