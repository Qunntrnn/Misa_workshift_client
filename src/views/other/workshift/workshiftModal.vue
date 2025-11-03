<template>
  <teleport to="body">
    <div v-if="visible" class="modal-backdrop" @click.self="emitClose">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ isEditMode ? "Sửa Ca làm việc" : "Thêm Ca làm việc" }}</h3>
          <div class="header-actions">
            <div class="mi-question-icon"></div>
            <button class="icon-btn" @click="emitClose">
              <i class="pi pi-times"></i>
            </button>
          </div>
        </div>

        <form class="modal-body" @submit.prevent>
          <!-- Mã ca -->
          <div class="form-row">
            <label>Mã ca <span class="req">*</span></label>
            <div class="input-wrapper">
              <input
                name="ShiftCode"
                ref="firstInput"
                v-model.trim="form.ShiftCode"
                :class="{ invalid: errors.ShiftCode }"
                type="text"
                @blur="validateField('ShiftCode')"
              />
              <div v-if="errors.ShiftCode" class="tooltip-error">
                Mã ca không được để trống.
              </div>
            </div>
          </div>

          <!-- Tên ca -->
          <div class="form-row">
            <label>Tên ca <span class="req">*</span></label>
            <div class="input-wrapper">
              <input
                name="ShiftName"
                v-model.trim="form.ShiftName"
                :class="{ invalid: errors.ShiftName }"
                type="text"
                @blur="validateField('ShiftName')"
              />
              <div v-if="errors.ShiftCode" class="tooltip-error">
                Tên ca không được để trống.
              </div>
            </div>
          </div>

          <!-- Giờ vào ca và Giờ hết ca -->
          <div class="form-row">
            <label>Giờ vào ca <span class="req">*</span></label>
            <div class="input-wrapper time-input">
              <input
                name="StartTime"
                v-model.trim="form.StartTime"
                :class="{ invalid: errors.StartTime }"
                type="time"
                @blur="validateField('StartTime')"
              />
              <div v-if="errors.ShiftCode" class="tooltip-error">
                Vui lòng nhập giờ vào ca.
              </div>
            </div>

            <label class="second-label"
              >Giờ hết ca <span class="req">*</span></label
            >
            <div class="input-wrapper time-input">
              <input
                name="EndTime"
                v-model.trim="form.EndTime"
                :class="{ invalid: errors.EndTime }"
                type="time"
                @blur="validateField('EndTime')"
              />
              <div v-if="errors.ShiftCode" class="tooltip-error">
                Vui lòng nhập giờ hết ca.
              </div>
            </div>
          </div>

          <!-- Bắt đầu nghỉ và Kết thúc nghỉ -->
          <div class="form-row">
            <label>Bắt đầu nghỉ giữa ca</label>
            <div class="input-wrapper time-input">
              <input v-model="form.BreakStartTime" type="time" />
            </div>

            <label class="second-label">Kết thúc nghỉ giữa ca</label>
            <div class="input-wrapper time-input">
              <input v-model="form.BreakEndTime" type="time" />
            </div>
          </div>

          <!-- Thời gian làm việc và nghỉ -->
          <div class="form-row">
            <label>Thời gian làm việc (giờ)</label>
            <div class="input-wrapper time-input">
              <input
                v-model.number="form.WorkingTime"
                type="number"
                min="0"
                step="0.5"
                disabled
              />
            </div>

            <label class="second-label">Thời gian nghỉ giữa ca (giờ)</label>
            <div class="input-wrapper time-input">
              <input
                v-model.number="form.BreakDuration"
                type="number"
                min="0"
                step="0.5"
                disabled
              />
            </div>
          </div>

          <!-- Mô tả -->
          <div class="form-row">
            <label>Mô tả</label>
            <div class="input-wrapper full">
              <textarea
                v-model.trim="form.Description"
                rows="3"
                placeholder="Nhập mô tả cho ca làm việc (nếu có)"
              ></textarea>
            </div>
          </div>
          <!-- Trạng thái (chỉ hiển thị khi sửa) -->
          <div v-if="isEditMode" class="form-row status-row">
            <label>Trạng thái</label>
            <div class="status-options">
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  :checked="form.Status === 1"
                  @change="form.Status = 1"
                />
                <span>Đang sử dụng</span>
              </label>
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  :checked="form.Status === 0"
                  @change="form.Status = 0"
                />
                <span>Ngừng sử dụng</span>
              </label>
            </div>
          </div>
        </form>

        <div class="modal-footer">
          <button class="btn outline" @click="emitClose">Hủy</button>
          <button v-if="!isEditMode" class="btn outline" @click="onSave(true)">
            Lưu và Thêm
          </button>
          <button class="btn primary" @click="onSave(false)">Lưu</button>
        </div>
      </div>
    </div>
    <AlertModal
      :visible="showAlert"
      :message="alertMessage"
      :title="alertTitle"
      :confirmMode="isConfirmMode"
      @close="showAlert = false"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
  </teleport>
</template>

<script setup>
/// <summary>
/// Component quản lý modal thêm/sửa Ca làm việc.
/// Hiển thị form nhập thông tin ca, xử lý validate, phím tắt, và xác nhận.
/// </summary>
/// <author>Trần Ngọc Quân</author>
/// <created>2025-11-02</created>

import {
  reactive,
  ref,
  watch,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick,
} from "vue";
import AlertModal from "./alertModal.vue";

/// <summary>
/// Biến quản lý trạng thái hiển thị modal cảnh báo, nội dung thông báo và chế độ xác nhận.
/// </summary>
const showAlert = ref(false);
const alertMessage = ref("");
const alertTitle = ref("");
const isConfirmMode = ref(true);
const pendingAction = ref(null); // Lưu hành động chờ xác nhận
const firstInvalidField = ref(null);

/// <summary>
/// Props nhận từ component cha: visible (bật/tắt modal) và editData (dữ liệu khi sửa).
/// </summary>
const props = defineProps({
  visible: { type: Boolean, default: false },
  editData: { type: Object, default: null },
});

/// <summary>
/// Các sự kiện emit ra component cha.
/// </summary>
const emit = defineEmits(["close", "save", "save-add"]);

/// <summary>
/// Kiểm tra chế độ hiện tại là sửa hay thêm.
/// </summary>
const isEditMode = computed(() => !!props.editData);

/// <summary>
/// Form dữ liệu ca làm việc.
/// </summary>
const form = reactive({
  ShiftCode: "",
  ShiftName: "",
  StartTime: "",
  EndTime: "",
  BreakStartTime: "",
  BreakEndTime: "",
  WorkingTime: null,
  BreakDuration: null,
  Description: "",
  Status: 1,
});

/// <summary>
/// Biến lưu trạng thái lỗi của từng trường input.
/// </summary>
const errors = reactive({
  ShiftCode: false,
  ShiftName: false,
  StartTime: false,
  EndTime: false,
});

/// <summary>
/// Ref tới input đầu tiên để focus khi mở modal.
/// </summary>
const firstInput = ref(null);

/// <summary>
/// Khi modal hiển thị → focus vào input đầu tiên.
/// </summary>
watch(
  () => props.visible,
  async (val) => {
    if (val) {
      await nextTick();
      firstInput.value?.focus();
    }
  }
);

/// <summary>
/// Lắng nghe phím tắt ESC, Ctrl+S, Ctrl+Shift+S để thao tác nhanh.
/// </summary>
function handleKeydown(e) {
  if (!props.visible) return;

  if (e.key === "Escape") {
    e.preventDefault();
    emitClose();
  }

  if (e.ctrlKey && e.key.toLowerCase() === "s" && !e.shiftKey) {
    e.preventDefault();
    onSave(false);
  }

  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "s") {
    e.preventDefault();
    onSave(true);
  }
}

/// <summary>
/// Đăng ký và hủy đăng ký sự kiện bàn phím.
/// </summary>
onMounted(() => window.addEventListener("keydown", handleKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", handleKeydown));

/// <summary>
/// Theo dõi dữ liệu editData để cập nhật form khi sửa.
/// </summary>
watch(
  () => props.editData,
  (newData) => {
    if (newData) {
      Object.assign(form, {
        ShiftCode: newData.workShiftCode || "",
        ShiftName: newData.workShiftName || "",
        StartTime: formatTimeForInput(newData.startTime),
        EndTime: formatTimeForInput(newData.endTime),
        BreakStartTime: formatTimeForInput(newData.breakStartTime),
        BreakEndTime: formatTimeForInput(newData.breakEndTime),
        WorkingTime: newData.workingTime || null,
        BreakDuration: newData.breakDuration || null,
        Description: newData.description || "",
        Status: newData.status ?? 1,
      });
    } else reset();

    Object.keys(errors).forEach((k) => (errors[k] = false));
  },
  { immediate: true }
);

/// <summary>
/// Tự động tính thời gian làm việc khi thay đổi giờ vào/ra.
/// </summary>
watch(
  () => [form.StartTime, form.EndTime],
  ([start, end]) => {
    if (start && end) {
      const startParts = start.split(":").map(Number);
      const endParts = end.split(":").map(Number);
      let startMinutes = startParts[0] * 60 + startParts[1];
      let endMinutes = endParts[0] * 60 + endParts[1];
      if (endMinutes < startMinutes) endMinutes += 24 * 60;
      form.WorkingTime = parseFloat(
        ((endMinutes - startMinutes) / 60).toFixed()
      );
    }
  }
);

/// <summary>
/// Tính thời gian nghỉ giữa ca.
/// </summary>
watch(
  () => [form.BreakStartTime, form.BreakEndTime],
  ([start, end]) => {
    if (start && end) {
      const [sh, sm] = start.split(":").map(Number);
      const [eh, em] = end.split(":").map(Number);
      let startMinutes = sh * 60 + sm;
      let endMinutes = eh * 60 + em;
      if (endMinutes < startMinutes) endMinutes += 24 * 60;
      form.BreakDuration = parseFloat(
        ((endMinutes - startMinutes) / 60).toFixed()
      );
    } else {
      form.BreakDuration = null;
    }
  }
);

/// <summary>
/// Hàm định dạng chuỗi thời gian để hiển thị trong input type="time".
/// </summary>
function formatTimeForInput(timeStr) {
  if (!timeStr) return "";
  const parts = timeStr.split(":");
  return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : timeStr;
}

/// <summary>
/// Validate từng trường khi rời input.
/// </summary>
function validateField(field) {
  switch (field) {
    case "ShiftCode":
      errors.ShiftCode = !form.ShiftCode.trim();
      break;
    case "ShiftName":
      errors.ShiftName = !form.ShiftName.trim();
      break;
    case "StartTime":
      errors.StartTime = !form.StartTime;
      break;
    case "EndTime":
      errors.EndTime = !form.EndTime;
      break;
  }
}

/// <summary>
/// Validate toàn bộ form.
/// </summary>
function validate() {
  errors.ShiftCode = !form.ShiftCode;
  errors.ShiftName = !form.ShiftName;
  errors.StartTime = !form.StartTime;
  errors.EndTime = !form.EndTime;
  return !Object.values(errors).some(Boolean);
}

/// <summary>
/// Reset toàn bộ dữ liệu form.
/// </summary>
function reset() {
  Object.assign(form, {
    ShiftCode: "",
    ShiftName: "",
    StartTime: "",
    EndTime: "",
    BreakStartTime: "",
    BreakEndTime: "",
    WorkingTime: null,
    BreakDuration: null,
    Description: "",
    Status: 1,
  });
  Object.keys(errors).forEach((k) => (errors[k] = false));
}

/// <summary>
/// Đóng modal, hiển thị cảnh báo nếu có dữ liệu chưa lưu.
/// </summary>
function emitClose() {
  const hasData =
    form.ShiftCode ||
    form.ShiftName ||
    form.StartTime ||
    form.EndTime ||
    form.Description;

  if (hasData) {
    alertTitle.value = "Thoát và không lưu ?";
    alertMessage.value = "Nếu thoát, tất cả thay đổi sẽ không được lưu.";
    showAlert.value = true;
    isConfirmMode.value = true;
    pendingAction.value = "close";
  } else {
    emit("close");
    reset();
  }
}

/// <summary>
/// Xử lý khi người dùng xác nhận hành động trong alert.
/// </summary>
function handleConfirm() {
  if (pendingAction.value === "close") {
    emit("close");
    reset();
  }
  showAlert.value = false;
  isConfirmMode.value = false;
  pendingAction.value = null;
}

/// <summary>
/// Xử lý lưu dữ liệu (Lưu hoặc Lưu & Thêm).
/// </summary>
function onSave(keepOpen) {
  if (!validate()) {
    firstInvalidField.value = Object.keys(errors).find((key) => errors[key]);

    nextTick(() => {
      const el = document.querySelector(`[name="${firstInvalidField.value}"]`);
      if (el) el.focus();
    });

    if (errors.ShiftCode) alertMessage.value = "Mã ca không được để trống.";
    else if (errors.ShiftName)
      alertMessage.value = "Tên ca không được để trống.";
    else if (errors.StartTime) alertMessage.value = "Vui lòng nhập giờ vào ca.";
    else if (errors.EndTime) alertMessage.value = "Vui lòng nhập giờ hết ca.";

    isConfirmMode.value = false;
    showAlert.value = true;
    return;
    reset();
  }

  ["StartTime", "EndTime", "BreakStartTime", "BreakEndTime"].forEach((key) => {
    const val = form[key];
    if (val === "") form[key] = null;
    else if (val) {
      const parts = val.split(":");
      if (parts.length === 1) form[key] = `${parts[0]}:00:00`;
      else if (parts.length === 2) form[key] = `${parts[0]}:${parts[1]}:00`;
    }
  });

  const payload = {
    WorkShiftCode: form.ShiftCode,
    WorkShiftName: form.ShiftName,
    StartTime: form.StartTime,
    EndTime: form.EndTime,
    BreakStartTime: form.BreakStartTime,
    BreakEndTime: form.BreakEndTime,
    WorkingTime: form.WorkingTime,
    BreakDuration: form.BreakDuration,
    Description: form.Description,
    Status: form.Status,
    CreatedBy: "Trần Ngọc Quân",
    ModifiedBy: "Admin",
  };

  emit(keepOpen ? "save-add" : "save", payload);
  if (!keepOpen) reset();
  if (keepOpen) reset();
}

/// <summary>
/// Khi alert đóng → focus lại input đầu tiên bị lỗi.
/// </summary>
watch(showAlert, (val) => {
  if (!val && firstInvalidField.value) {
    nextTick(() => {
      const el = document.querySelector(`[name="${firstInvalidField.value}"]`);
      if (el) el.focus();
    });
  }
});
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.modal {
  width: 680px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 490px;
  font-size: 14px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.modal-header h3 {
  font-size: 25px;
  font-weight: 600;
  margin: 0;
}

.icon-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 15px;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-body {
  padding: 24px;
  overflow: hidden;
  flex: 1;
}

/* Form layout */
.form-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
  gap: 12px;
}

.form-row label {
  flex: 0 0 140px;
  text-align: left;
  padding-top: 6px;
  font-size: 13px;
  color: #374151;
  font-weight: 600;
}

.form-row label.second-label {
  flex: 0 0 160px;
  margin-left: 16px;
  text-align: left;
  padding-top: 6px;
}

.input-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.input-wrapper.full {
  flex: 1;
}

.input-wrapper.time-input {
  max-width: 160px;
}

input,
textarea {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 13px;
  background-color: #fff;
  outline: none;
  height: 32px;
}

input[type="time"],
input[type="number"] {
  height: 32px;
}

input:focus,
textarea:focus {
  border-color: #3b82f6;
}

input[type="time"] {
  padding-right: 8px;
}

input:disabled {
  background-color: #f3f4f6;
}

textarea {
  resize: vertical;
  min-height: 70px;
  height: auto;
  font-family: inherit;
}

.req {
  color: #ef4444;
}

input.invalid,
textarea.invalid {
  border-color: #ef4444;
}

.error-tip {
  color: #ef4444;
  font-size: 12px;
  margin-top: 4px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #e5e7eb;
}

.btn {
  height: 28px;
  padding: 0 20px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #fff;
  cursor: pointer;
  font-weight: 500;
  font-size: 13px;
  transition: all 0.2s;
}

.btn.primary {
  background: #16a34a;
  color: #fff;
  border-color: #16a34a;
}

.btn.outline {
  background: #fff;
  color: #374151;
  border-color: #d1d5db;
}

.btn:hover {
  opacity: 0.85;
}

.btn.primary:hover {
  background: #15803d;
}

.mi-question-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -50px -36px;
  width: 24px;
  height: 24px;
  transform: scale(0.8);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #374151;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

/* Dòng trạng thái nằm cùng hàng */
.status-row {
  align-items: center; /* Giúp label và checkbox thẳng hàng giữa */
}

.status-row label {
  padding-top: 0; /* Bỏ padding mặc định của form-row label */
}

.status-options {
  display: flex;
  align-items: center;
  gap: 24px; /* Khoảng cách giữa 2 checkbox */
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #374151;
}

/* Tooltip hiển thị khi input invalid */
.input-wrapper {
  position: relative;
}

.input-wrapper .tooltip-error {
  position: absolute;
  bottom: -36px;
  left: 30%;
  background: #0e0e0e;
  color: #fff;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  opacity: 0;
  transform: translateY(-6px);
  transition: opacity 0.2s, transform 0.2s;
  pointer-events: none;
  z-index: 10;
}

.input-wrapper:hover .tooltip-error,
.input-wrapper:focus-within .tooltip-error {
  opacity: 1;
  transform: translateY(0);
}

.input-wrapper .tooltip-error::after {
  content: "";
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  border-width: 6px;
  border-style: solid;
  border-color: transparent transparent #0e0e0e transparent;
}
</style>
