<script setup>
defineProps({ sub: String })
</script>

<template>
  <div class="flex flex-col gap-2">
    <img src="/icon.svg" alt="" width="64" height="64" />
    <div class="font-brand text-[40px] font-semibold leading-none">List.a</div>
    <p v-if="sub" class="text-mute">{{ sub }}</p>
  </div>
</template>
