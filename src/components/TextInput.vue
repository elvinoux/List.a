<script setup>
defineProps({ modelValue: [String, Number], label: String, id: { type: String, required: true }, type: { type: String, default: 'text' }, inputmode: String, autocomplete: String, placeholder: String })
defineEmits(['update:modelValue'])
</script>

<template>
  <label :for="id" class="block text-sm font-semibold">
    {{ label }}
    <input :id="id" :type="type" :inputmode="inputmode" :autocomplete="autocomplete" :placeholder="placeholder" :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="field mt-1.5 block min-h-[52px] w-full px-4 text-[17px] font-normal" />
  </label>
</template>
