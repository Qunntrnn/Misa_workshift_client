<template>
  <teleport to="body">
    <div
      class="header-filter-portal"
      :style="{ top: headerFilterPos.top + 'px', left: headerFilterPos.left + 'px' }"
      @click.stop
    >
      <div class="filter-header">
        <div class="filter-title">Lọc {{ headers[headerFilterOpenIndex]?.label }}</div>
        <button class="filter-close" @click="$emit('close')" aria-label="Đóng">×</button>
      </div>

      <div class="filter-body">
        <template v-if="currentColType === 'text'">
          <label class="filter-row">
            <select v-model="headerFilterState.operator" class="filter-select">
              <option value="contains">Chứa</option>
              <option value="equals">Bằng</option>
              <option value="starts">Bắt đầu</option>
              <option value="ends">Kết thúc</option>
            </select>
          </label>
          <label class="filter-row">
            <input
              type="text"
              v-model="headerFilterState.value"
              class="filter-input"
              placeholder="Nhập giá trị lọc"
              @keyup.enter="$emit('apply')"
            />
          </label>
        </template>

        <template v-else-if="currentColType === 'number'">
          <label class="filter-row">
            <select v-model="headerFilterState.operator" class="filter-select">
              <option value="equals">Bằng</option>
              <option value="gt">Lớn hơn</option>
              <option value="lt">Nhỏ hơn</option>
              <option value="between">Khoảng</option>
            </select>
          </label>
          <label class="filter-row" v-if="headerFilterState.operator === 'between'">
            <input
              type="number"
              v-model.number="headerFilterState.from"
              class="filter-input"
              placeholder="Từ"
            />
            <input
              type="number"
              v-model.number="headerFilterState.to"
              class="filter-input"
              placeholder="Đến"
              style="margin-top:8px"
              @keyup.enter="$emit('apply')"
            />
          </label>
          <label class="filter-row" v-else>
            <input
              type="number"
              v-model.number="headerFilterState.value"
              class="filter-input"
              placeholder="Nhập giá trị"
              @keyup.enter="$emit('apply')"
            />
          </label>
        </template>

        <template v-else-if="currentColType === 'date' || currentColType === 'datetime'">
          <label class="filter-row">
            <select v-model="headerFilterState.operator" class="filter-select">
              <option value="on">Ngày</option>
              <option value="before">Trước</option>
              <option value="after">Sau</option>
              <option value="between">Khoảng</option>
            </select>
          </label>
          <label class="filter-row" v-if="headerFilterState.operator === 'between'">
            <input
              :type="currentColType === 'datetime' ? 'datetime-local' : 'date'"
              v-model="headerFilterState.from"
              class="filter-input"
            />
            <input
              :type="currentColType === 'datetime' ? 'datetime-local' : 'date'"
              v-model="headerFilterState.to"
              class="filter-input"
              style="margin-top:8px"
              @keyup.enter="$emit('apply')"
            />
          </label>
          <label class="filter-row" v-else>
            <input
              :type="currentColType === 'datetime' ? 'datetime-local' : 'date'"
              v-model="headerFilterState.value"
              class="filter-input"
              @keyup.enter="$emit('apply')"
            />
          </label>
        </template>

        <template v-else>
          <label class="filter-row">
            <select v-model="headerFilterState.operator" class="filter-select">
              <option value="contains">Chứa</option>
              <option value="equals">Bằng</option>
            </select>
          </label>
          <label class="filter-row">
            <input
              type="text"
              v-model="headerFilterState.value"
              class="filter-input"
              placeholder="Nhập giá trị lọc"
              @keyup.enter="$emit('apply')"
            />
          </label>
        </template>
      </div>

      <div class="filter-actions">
        <button class="btn btn-muted" @click="$emit('clear')">Bỏ lọc</button>
        <button class="btn btn-muted" @click="$emit('close')">Hủy</button>
        <button class="btn btn-primary" @click="$emit('apply')">Áp dụng</button>
      </div>
    </div>
  </teleport>
</template>

<script setup>
defineProps({
  headers: { type: Array, required: true },
  headerFilterOpenIndex: { type: Number, required: true },
  headerFilterPos: { type: Object, required: true },
  headerFilterState: { type: Object, required: true },
  currentColType: { type: String, required: true },
});

defineEmits(['close', 'apply', 'clear']);
</script>

<style scoped>
.header-filter-portal {
  position: fixed;
  width: 340px;
  background: #fff;
  border: 1px solid #e5e9f2;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
  padding: 12px;
  z-index: 100000;
}

.filter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.filter-title {
  font-weight: 600;
  font-size: 15px;
}

.filter-close {
  background: transparent;
  border: none;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.filter-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.filter-row {
  display: block;
}

.filter-select, .filter-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #e5e9f2;
  border-radius: 6px;
  background: white;
}

.filter-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.btn {
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  border: none;
}

.btn-muted {
  background: #f3f4f6;
  color: #111827;
}

.btn-primary {
  background: #059669;
  color: white;
}
</style>