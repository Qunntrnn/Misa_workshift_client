<template>
  <div class="toast-wrap" aria-live="polite" aria-atomic="true">
    <div v-for="msg in messages" :key="msg.id" :class="['toast', msg.type]">
      <span class="toast-icon" aria-hidden="true">{{ iconFor(msg.type) }}</span>
      <div class="toast-body">{{ msg.text }}</div>
      <button class="toast-close" @click="remove(msg.id)" aria-label="Close">&times;</button>
    
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'

const messages = reactive([])

function show(text, type = 'success', timeout = 3000) {
  const id = Date.now() + Math.random()
  messages.push({ id, text, type, timeout })
  if (timeout > 0) {
    setTimeout(() => remove(id), timeout)
  }
}

function remove(id) {
  const idx = messages.findIndex(m => m.id === id)
  if (idx !== -1) messages.splice(idx, 1)
}

function iconFor(type) {
  switch (type) {
    case 'success': return '✓'
    case 'info': return 'ℹ'
    case 'warn': return '⚠'
    case 'error': return '✖'
    default: return 'ℹ'
  }
}

defineExpose({ show })
</script>

<style scoped>
.toast-wrap {
  position: fixed;
  right: 16px;
  top: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

/* Toast card */
.toast {
  pointer-events: auto;
  min-width: 240px;
  max-width: 420px;
  padding: 12px 14px;
  border-radius: 8px;
  color: #fff;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  display: flex;
  align-items: center;
  gap: 10px;
  transform-origin: right top;
  overflow: hidden;
  position: relative;
  animation: toastIn 360ms cubic-bezier(.2,.9,.33,1) both;
  border: 1px solid rgba(255,255,255,0.06);
}

/* Icon */
.toast-icon {
  flex: 0 0 28px;
  height: 28px;
  display: inline-grid;
  place-items: center;
  font-weight: 700;
  font-size: 14px;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  color: #fff;
  background: rgba(255,255,255,0.08);
}

/* Body text */
.toast .toast-body {
  flex: 1;
  margin: 0;
  font-size: 13px;
  line-height: 1.2;
}

/* Close button */
.toast .toast-close {
  background: transparent;
  border: none;
  color: rgba(255,255,255,0.9);
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  line-height: 1;
  opacity: 0.9;
}




/* Type colors */
.toast.success { background: linear-gradient(90deg, #1e7e34, #28a745); }
.toast.info    { background: linear-gradient(90deg, #117a8b, #17a2b8); }
.toast.warn    { background: linear-gradient(90deg, #b38600, #ffc107); color: #222; }
.toast.error   { background: linear-gradient(90deg, #b02a37, #dc3545); }

/* Make icon color match tone (subtle) */
.toast.success .toast-icon { background: rgba(255,255,255,0.12); }
.toast.info .toast-icon    { background: rgba(255,255,255,0.12); }
.toast.warn .toast-icon    { background: rgba(0,0,0,0.08); color: #222; }
.toast.error .toast-icon   { background: rgba(255,255,255,0.12); }

/* Entrance animation */
@keyframes toastIn {
  from { transform: translateX(20px) scale(.98); opacity: 0; }
  to   { transform: translateX(0) scale(1); opacity: 1; }
}


/* Responsive: shrink on small screens */
@media (max-width: 420px) {
  .toast-wrap { right: 8px; left: 8px; top: 12px; }
  .toast { max-width: none; width: auto; }
}
</style>