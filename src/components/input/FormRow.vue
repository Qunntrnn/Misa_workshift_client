<template>
  <div class="form-row">
    <slot></slot>
  </div>
</template>

<style scoped>
.form-row {
  display: flex;
  gap: 10px;
}
.form-group {
  flex: 1;
}
</style>
