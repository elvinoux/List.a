import { reactive, computed } from 'vue'
// Kept outside the page so counts survive switching tabs mid-count.
export const restockDraft = reactive({})
export const restockCount = computed(() => Object.values(restockDraft).reduce((a, n) => a + n, 0))
export const clearDraft = () => Object.keys(restockDraft).forEach(k => delete restockDraft[k])
