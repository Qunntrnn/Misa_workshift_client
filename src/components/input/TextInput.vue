<template>
  <div class="form-group">
    <label :for="name">{{ label }}</label>
    <input :type="type" :name="name" :required="required" v-model="model" />
  </div>
</template>

<script setup>
const props = defineProps({
  label: String,
  name: String,
  type: { type: String, default: "text" },
  required: Boolean,
});

const model = defineModel();
</script>

<style scoped>
.form-group {
  display: flex;
  flex-direction: row;
  margin-bottom: 10px;
}
</style>
