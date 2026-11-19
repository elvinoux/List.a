<script setup>
defineProps({ modelValue: [String, Number], label: String, id: { type: String, required: true }, type: { type: String, default: 'text' }, inputmode: String, autocomplete: String, placeholder: String })
defineEmits(['update:modelValue'])
</script>

<template>
  <label :for="id" class="block font-bold">
    {{ label }}
    <input :id="id" :type="type" :inputmode="inputmode" :autocomplete="autocomplete" :placeholder="placeholder" :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="mt-1 block min-h-[52px] w-full rounded-md border-2 border-line bg-page px-3 text-lg font-normal placeholder:text-mute/70" />
  </label>
</template>
