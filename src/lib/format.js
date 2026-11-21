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
// Exact peso, keeps centavos when there are any (₱12.50, ₱300)
export const pesoExact = n => '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })
export const BUNDLES = [12, 24, 25]
// Bundle cost split into one piece, rounded to the centavo
export const perPiece = (paid, pieces) => Math.round((paid / pieces) * 100) / 100

// ---- Margin. Margin (%) = (Selling price − Cost) ÷ Selling price × 100
export const TARGET_MARGIN = 13 // healthy floor for a store item
export const marginPct = (price, cost) => (price > 0 && cost != null && cost !== '' && !Number.isNaN(Number(cost)))
  ? ((price - Number(cost)) / price) * 100 : null
// Lowest whole-peso price that still makes the target margin: cost ÷ (1 − 13%), rounded up
export const suggestPrice = cost => (cost > 0 ? Math.ceil(Math.round((cost / (1 - TARGET_MARGIN / 100)) * 100) / 100) : null)
// 'good' at or above target, 'low' between 0 and target, 'loss' at or below 0
export const marginLevel = m => (m === null ? null : m >= TARGET_MARGIN ? 'good' : m > 0 ? 'low' : 'loss')
export const pct1 = m => (Math.round(m * 10) / 10).toLocaleString('en-PH') + '%'
