<template>
  <div class="form-group">
    <label>{{ label }}</label>
    <input type="date" v-model="model" />
    <slot></slot>
  </div>
</template>
<script setup>
const props = defineProps({
  label: String
})
const model = defineModel()
</script>

<style scoped>
.form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>
