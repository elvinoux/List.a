<script setup>
import { ref, computed } from 'vue'
import Sheet from './Sheet.vue'
import Chip from './Chip.vue'
import TextInput from './TextInput.vue'
import AppButton from './AppButton.vue'
import ProductIcon from './ProductIcon.vue'
import { SHAPES, KINDS } from '../lib/format'
import { addItem, saveErrorText } from '../lib/data'
import { showToast } from '../lib/toast'

const props = defineProps({ storeId: String })
const emit = defineEmits(['close'])
const f = ref({ name: '', kind: 'Food', shape: 'pack', qty: '' })
const busy = ref(false), err = ref('')
const ok = computed(() => f.value.name.trim().length > 1)
async function save() {
  busy.value = true; err.value = ''
  try {
    await addItem({ storeId: props.storeId, ...f.value })
    showToast(`Added ${f.value.name.trim()}. Waiting for the owner to set the price.`)
    emit('close')
  } catch (e) { err.value = saveErrorText(e) } finally { busy.value = false }
}
</script>

<template>
  <Sheet label="Add new item" @close="emit('close')">
    <h2 class="money text-center text-xl">Add new item</h2>
    <form class="mt-2 flex flex-col gap-4" @submit.prevent="ok && !busy && save()">
      <TextInput id="ni-name" v-model="f.name" label="Item name" placeholder="Example: Banana cue" autocomplete="off" />
      <fieldset>
        <legend class="text-sm font-semibold">Looks like</legend>
        <div class="mt-1.5 grid grid-cols-5 gap-2">
          <button v-for="s in SHAPES" :key="s" type="button" :aria-label="s" :aria-pressed="f.shape === s" @click="f.shape = s"
            :class="['flex min-h-14 items-center justify-center rounded-sm border bg-page transition-colors', f.shape === s ? 'border-ink bg-surface ring-2 ring-ink' : 'border-line']">
            <ProductIcon :shape="s" color="#8a8170" :size="40" />
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend class="text-sm font-semibold">Kind</legend>
        <div class="mt-1.5 flex flex-wrap gap-2"><Chip v-for="k in KINDS" :key="k" :selected="f.kind === k" @click="f.kind = k">{{ k }}</Chip></div>
      </fieldset>
      <TextInput id="ni-qty" v-model="f.qty" label="How many on the shelf now?" inputmode="numeric" placeholder="0" />
      <p class="text-sm text-mute">The owner will set the price. You can sell it once it has one.</p>
      <p v-if="err" class="font-semibold text-danger" role="alert">{{ err }}</p>
      <div class="grid grid-cols-[1fr_2fr] gap-2.5">
        <AppButton variant="secondary" @click="emit('close')">Cancel</AppButton>
        <AppButton type="submit" :disabled="!ok || busy">{{ busy ? 'Adding…' : 'Add item' }}</AppButton>
      </div>
    </form>
  </Sheet>
</template>
