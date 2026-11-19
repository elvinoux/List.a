<script setup>
const props = defineProps({ shape: { type: String, default: 'pack' }, color: { type: String, default: '#8a8170' }, size: { type: Number, default: 56 } })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 48 48" aria-hidden="true">
    <ellipse cx="24" cy="44.5" rx="13" ry="2.5" fill="#000" opacity=".13" />
    <template v-if="shape === 'bottle'">
      <path d="M20 4h8v7c0 2 6 4 6 10v19a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V21c0-6 6-8 6-10z" :fill="color" /><rect x="19" y="2" width="10" height="4" rx="1" fill="#333" /><rect x="14" y="24" width="20" height="9" fill="#fff" opacity=".85" />
    </template>
    <template v-else-if="shape === 'can'">
      <rect x="11" y="12" width="26" height="28" rx="4" :fill="color" /><ellipse cx="24" cy="13" rx="13" ry="3.5" fill="#cfcfcf" /><rect x="11" y="22" width="26" height="8" fill="#fff" opacity=".8" />
    </template>
    <template v-else-if="shape === 'sachet'">
      <path d="M12 6l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3v36H12z" :fill="color" /><circle cx="24" cy="26" r="6" fill="#fff" opacity=".85" />
    </template>
    <template v-else-if="shape === 'egg'">
      <ellipse cx="24" cy="25" rx="12" ry="16" :fill="color" /><ellipse cx="19" cy="18" rx="3" ry="5" fill="#fff" opacity=".55" />
    </template>
    <template v-else-if="shape === 'sack'">
      <path d="M16 8h16l-2 5c6 4 8 12 8 20a9 9 0 0 1-9 9H19a9 9 0 0 1-9-9c0-8 2-16 8-20z" :fill="color" /><path d="M17 13h14" stroke="#000" stroke-opacity=".3" stroke-width="2" /><rect x="17" y="26" width="14" height="7" rx="1" fill="#fff" opacity=".8" />
    </template>
    <template v-else-if="shape === 'pouch'">
      <path d="M14 8h20l2 30a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" :fill="color" /><rect x="14" y="6" width="20" height="4" fill="#000" opacity=".25" /><rect x="17" y="22" width="14" height="8" rx="1" fill="#fff" opacity=".8" />
    </template>
    <template v-else-if="shape === 'bar'">
      <rect x="7" y="16" width="34" height="20" rx="8" :fill="color" /><ellipse cx="24" cy="26" rx="9" ry="4" fill="#fff" opacity=".6" />
    </template>
    <template v-else-if="shape === 'box'">
      <path d="M8 18L24 12 40 18 40 38 24 44 8 38Z" :fill="color" /><path d="M24 24L40 18 40 38 24 44Z" fill="#000" opacity=".15" /><path d="M8 18L24 24 40 18 24 12Z" fill="#fff" opacity=".25" /><path d="M14 16L30 22 30 28 26 29.5 26 23.5 10 17.5Z" fill="#f1ddb2" />
    </template>
    <template v-else-if="shape === 'spices'">
      <rect x="15" y="6" width="18" height="8" rx="2" fill="#333" /><path d="M14 14h20v26a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" :fill="color" /><rect x="14" y="22" width="20" height="12" fill="#fff" opacity=".85" /><circle cx="20" cy="28" r="1.6" :fill="color" /><circle cx="24" cy="26.5" r="1.6" fill="#7a4a2a" /><circle cx="28" cy="28.5" r="1.6" :fill="color" />
    </template>
    <template v-else>
      <path d="M7 12q17-6 34 0v24q-17 6-34 0z" :fill="color" /><rect x="14" y="20" width="20" height="8" rx="2" fill="#fff" opacity=".85" />
    </template>
  </svg>
</template>
