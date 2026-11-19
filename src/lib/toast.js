import { reactive } from 'vue'
export const toast = reactive({ msg: '', undo: null, error: false, _t: null })
export function showToast(msg, { undo = null, error = false } = {}) {
  clearTimeout(toast._t)
  Object.assign(toast, { msg, undo, error })
  toast._t = setTimeout(() => { toast.msg = ''; toast.undo = null }, 6000)
}
export function hideToast() { clearTimeout(toast._t); toast.msg = ''; toast.undo = null }
