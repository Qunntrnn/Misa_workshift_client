<template>
  <div class="form-group">
    <label>{{ label }}</label>
    <select v-model="model">
      <option value="">{{ placeholder }}</option>
      <option
        v-for="option in options"
        :key="option"
        :value="option"
      >
        {{ option }}
      </option>
    </select>
  </div>
</template>

<script setup>
const props = defineProps({
  label: String,
  options: {
    type: Array,
    default: () => []
  },
  placeholder: {
    type: String,
    default: 'Chọn một giá trị'
  }
})

const model = defineModel()
</script>

<style scoped>
.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
}

select {
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
</style>
