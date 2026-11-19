<script setup>
defineProps({ sub: String })
</script>

<template>
  <div class="flex flex-col gap-3">
    <img src="/icon.svg" alt="" width="56" height="56" class="rounded-[14px] shadow-[var(--shadow-card)]" />
    <div class="font-brand text-[36px] font-extrabold leading-none tracking-[-0.035em]">List.a</div>
    <p v-if="sub" class="text-mute">{{ sub }}</p>
  </div>
</template>
