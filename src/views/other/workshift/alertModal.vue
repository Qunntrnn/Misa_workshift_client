<template>
  <teleport to="body">
    <div v-if="visible" class="alert-backdrop">
      <div class="alert-box">
        <div class="alert-header">
          <div class="icon-warning"></div>
          <span class="title">{{ title }}</span>
        </div>

        <p class="message">{{ message }}</p>

        <div class="actions">
          <!-- Nếu là dạng confirm thì hiển thị 2 nút -->
          <template v-if="confirmMode">
            <button class="btn outline" @click="$emit('close')">Hủy</button>
            <button class="btn primary" @click="$emit('confirm')">Đồng ý</button>
          </template>

          <!-- Nếu chỉ là cảnh báo đơn thuần -->
          <template v-else>
            <button class="btn primary" @click="$emit('close')">Đóng</button>
          </template>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup>
defineProps({
  visible: Boolean,
  message: String,
  title: { type: String, default: "Cảnh báo!" },
  confirmMode: { type: Boolean, default: false }, // chế độ confirm
});
defineEmits(["close", "confirm", "cancel"]);
</script>

<style scoped>
.alert-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10001;
}

.alert-box {
  background: #fff;
  border-radius: 8px;
  width: 380px;
  padding: 20px 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 17px;
  color: #111827;
  margin-bottom: 10px;
}

.icon-warning {
  background: url("@/assets/images/MIICON3.svg") no-repeat -218px -149px;
  width: 20px;
  height: 20px;
  transform: scale(1.2);
}

.message {
  font-size: 14px;
  color: #374151;
  margin-bottom: 16px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn {
  border-radius: 6px;
  padding: 6px 16px;
  cursor: pointer;
  font-weight: 500;
  font-size: 13px;
  transition: all 0.2s;
}

.btn.primary {
  background: #059669;
  color: #fff;
  border: none;
}

.btn.primary:hover {
  background: #047857;
}

.btn.outline {
  background: #fff;
  color: #374151;
  border: 1px solid #d1d5db;
}
</style>
