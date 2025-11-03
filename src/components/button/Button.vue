<template>
  <button :class="['btn', buttonClass]" @click="handleClick">
    + {{ label }}
  </button>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({
  label: {
    type: String,
    default: "Thêm",
  },
  type: {
    type: String,
    default: "primary",
  },
});

const emit = defineEmits(["click"]);

const handleClick = () => {
  emit("click");
};

const buttonClass = computed(() => {
  switch (props.type) {
    case "secondary":
      return "btn-secondary";
    case "danger":
      return "btn-danger";
    default:
      return "btn-primary";
  }
});
</script>

<style scoped>
.btn {
  border: none;
  padding: 5px 16px;
  border-radius: 4px;
  cursor: pointer;
  color: #fff;
  transition: background-color 0.2s ease;
  font-size: 14px;
}

/* Button types */
.btn-primary {
  background-color: #009b71;
}
.btn-primary:hover {
  background-color: #007b5d;
}

.btn-secondary {
  background-color: #6c757d;
}
.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-danger {
  background-color: #dc3545;
}

.btn-danger:hover {
  background-color: #c82333;
}
</style>
