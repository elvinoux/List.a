export const peso = n => '₱' + Math.round(n || 0).toLocaleString('en-PH')
export const time = d => (d ? d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' }) : '')
export const dayKey = (d = new Date()) => {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
export const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
export const newId = () => crypto.randomUUID()
export const LOW = 5
export const KINDS = ['Drinks', 'Food', 'Repack', 'Personal care', 'Other']
export const SHAPES = ['bottle', 'can', 'sachet', 'pack', 'egg', 'sack', 'pouch', 'bar', 'box', 'spices']
const PAL = ['#d62b1f', '#2a7fd4', '#f08a12', '#1aa38a', '#8e44ad', '#e3b520', '#7a4a2a', '#c0392b']
export const colorFor = name => PAL[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length]
