<template>
  <main class="content workshift-page">
    <!-- HEADER -->
    <div class="content-header">
      <h2>Ca làm việc</h2>
      <div class="header-actions">
        <Button type="primary" label="Thêm" @click="openModal" />
      </div>
    </div>

    <!-- SEARCH BAR & BULK ACTIONS -->
    <div class="search-bar">
      <div class="search-group">
        <div class="search-input-wrapper">
  <div class="mi-search-icon"></div>
  <input
    type="text"
    id="tableSearch"
    placeholder="Tìm kiếm..."
    class="search-table"
    v-model="searchText"
    @input="onSearchChange"
  />
</div>


        <template v-if="hasSelection">
          <div class="bulk-actions">
            <span class="selection-info">Đã chọn {{ selectedCount }}</span>
            <button class="link-clear" @click="clearSelection">Bỏ chọn</button>
            <div class="actions-divider"></div>

            <!-- Nếu tất cả active hoặc hỗn hợp -->
            <button
              v-if="anyActive"
              class="btn-outline-danger"
              @click="handlePauseSelected(0)"
            >
              <div class="mi-pause-icon"></div>
              Ngừng sử dụng
            </button>

            <!-- Nếu tất cả inactive hoặc hỗn hợp -->
            <button
              v-if="anyInactive"
              class="btn-outline-success"
              @click="handleActivateSelected(1)"
            >
              <div class="mi-play-icon"></div>
              Kích hoạt
            </button>

            <button class="btn-outline-danger" @click="handleDeleteSelected">
              Xóa
            </button>
          </div>
        </template>
      </div>

      <div class="search-actions">
        <template v-if="!hasSelection">
          <div class="actions-divider"></div>
          <button
            style="height: 28px; width: 42px; border-radius: 4px"
            class="table-btn"
            @click="handleReload"
          >
            <div class="mi-reload-icon"></div>
          </button>
        </template>
      </div>
    </div>

    <!-- TABLE -->
    <div class="table-wrapper">
      <div v-if="isLoading" style="text-align: center; padding: 20px">
        <div class="spinner"></div>
      </div>
      <div
        v-else-if="isError"
        style="text-align: center; padding: 20px; color: red"
      >
        Có lỗi xảy ra khi tải dữ liệu
      </div>

      <Table
        v-else
        ref="tableRef"
        :headers="tableHeaders"
        :data="tableData"
        :showFilter="true"
        :currentPage="currentPage"
        :pageSize="pageSize"
        :totalRecords="totalRecords"
        :sortState="currentSortState"
        @edit="handleEdit"
        @delete="handleDelete"
        @selection-change="onSelectionChange"
        @page-change="handlePageChange"
        @page-size-change="handlePageSizeChange"
        @row-dblclick="handleEdit"
        @sort-change="handleSortChange"
      >
        <template #status="{ value }">
          <span
            :style="{
              color: Number(value) === 1 ? '#009b71' : '#dc2626',
              backgroundColor: Number(value) === 1 ? '#ebfef6' : '#fee2e2',
              padding: '2px 8px',
              borderRadius: '9999px',
            }"
          >
            {{ Number(value) === 1 ? "Đang sử dụng" : "Ngưng sử dụng" }}
          </span>
        </template>

        <template #row-menu="{ row, close }">
          <button class="row-menu-item" @click="handleDuplicate(row)">
            <i class="pi pi-clone"></i>
            <span>Nhân bản</span>
          </button>
          <button class="row-menu-item danger" @click="handleDelete(row)">
            <i class="pi pi-trash"></i>
            <span>Xóa</span>
          </button>
          <button
            class="row-menu-item"
            @click="
              handlePause(row);
              close();
            "
          >
            <i
              :class="Number(row.status) === 1 ? 'pi pi-pause' : 'pi pi-play'"
            ></i>
            <span>{{
              Number(row.status) === 1 ? "Ngừng hoạt động" : "Kích hoạt"
            }}</span>
          </button>
        </template>
      </Table>
    </div>

    <!-- MODAL -->
    <WorkshiftModal
      :visible="modalVisible"
      :editData="editingRow"
      @close="closeModal"
      @save="onSaveModal"
      @save-add="onSaveAddModal"
    />

    <!-- TOAST -->
    <Toast ref="toastRef" />
  </main>
</template>

<script setup>
import { ref, computed } from "vue";
import Table from "../../../components/table/Table.vue";
import Button from "../../../components/button/Button.vue";
import Toast from "@/components/toast/Toast.vue";
import WorkshiftModal from "@/views/other/workshift/workshiftModal.vue";
import "primeicons/primeicons.css";
import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import {
  pagingWorkshift,
  deleteWorkshift,
  createWorkshift,
  updateWorkshift,
  deleteMultipleWorkshifts,
  setWorkshiftActive,
  setWorkshiftInactive,
} from "@/api/workshift";

// REACTIVE VARIABLES
const tableHeaders = [
  { key: "workShiftCode", label: "Mã ca", type: "text", width: "100px" },
  { key: "workShiftName", label: "Tên ca", type: "text", width: "250px" },
  { key: "startTime", label: "Giờ vào ca", type: "time", width: "130px" },
  { key: "endTime", label: "Giờ hết ca", type: "time", width: "130px" },
  {
    key: "breakStartTime",
    label: "Giờ bắt đầu nghỉ",
    type: "time",
    width: "200px",
  },
  {
    key: "breakEndTime",
    label: "Giờ kết thúc nghỉ",
    type: "time",
    width: "200px",
  },
  {
    key: "workingTime",
    label: "Thời gian làm việc",
    type: "text",
    width: "200px",
    textAlign: "right",
  },
  {
    key: "breakTime",
    label: "Thời gian nghỉ",
    type: "text",
    width: "200px",
    textAlign: "right",
  },
  { key: "status", label: "Trạng thái", type: "status", width: "200px" },
  { key: "createdBy", label: "Người tạo", type: "text", width: "200px" },
  { key: "createdDate", label: "Ngày tạo", type: "date", width: "200px" },
  { key: "updatedBy", label: "Người sửa", type: "text", width: "200px" },
  { key: "updatedDate", label: "Ngày sửa", type: "date", width: "200px" },
];

const queryClient = useQueryClient();
const toastRef = ref(null);
const modalVisible = ref(false);
const editingRow = ref(null);

// Pagination & search & sort
const currentPage = ref(1);
const pageSize = ref(20);
const searchText = ref("");
const sortJson = ref("[]");
const currentSortState = ref([]); // Lưu trạng thái sort để persist qua re-render
const totalRecords = ref(0);

// Selection
const selectedRows = ref([]);
const tableRef = ref(null);
const hasSelection = computed(() => selectedRows.value.length > 0);
const selectedCount = computed(() => selectedRows.value.length);

const anyActive = computed(() =>
  selectedRows.value.some((row) => row.status === 1)
);
const anyInactive = computed(() =>
  selectedRows.value.some((row) => row.status === 0)
);

// FETCH DATA
const {
  data: responseData,
  isLoading,
  isError,
  refetch,
} = useQuery({
  queryKey: ["workshifts-paging", currentPage, pageSize, searchText, sortJson],
  queryFn: () =>
    pagingWorkshift(
      currentPage.value,
      pageSize.value,
      searchText.value,
      sortJson.value
    ),
  keepPreviousData: true,
  staleTime: 1000 * 60,
});

const tableData = computed(() => {
  if (!responseData.value) return [];
  totalRecords.value = responseData.value.totalRecords || 0;
  return responseData.value.data || [];
});

// MUTATIONS
const createMutation = useMutation({
  mutationFn: (payload) => createWorkshift(payload),
  onSuccess: () => {
    queryClient.invalidateQueries(["workshifts-paging"]);
    toastRef.value?.show?.("Đã thêm bản ghi", "success");
  },
  onError: () => toastRef.value?.show?.("Thêm thất bại", "error"),
});

const updateMutation = useMutation({
  mutationFn: ({ id, payload }) => updateWorkshift(id, payload),
  onSuccess: () => {
    queryClient.invalidateQueries(["workshifts-paging"]);
    toastRef.value?.show?.("Đã cập nhật bản ghi", "success");
  },
  onError: () => toastRef.value?.show?.("Cập nhật thất bại", "error"),
});

const deleteMutation = useMutation({
  mutationFn: (id) => deleteWorkshift(id),
  onSuccess: () => {
    queryClient.invalidateQueries(["workshifts-paging"]);
    toastRef.value?.show?.("Đã xóa bản ghi", "success");
  },
  onError: () => toastRef.value?.show?.("Xóa thất bại", "error"),
});

const deleteMultipleMutation = useMutation({
  mutationFn: (ids) => deleteMultipleWorkshifts(ids),
  onSuccess: (_, ids) => {
    queryClient.invalidateQueries(["workshifts-paging"]);
    toastRef.value?.show?.(`Đã xóa ${ids.length} bản ghi`, "success");
  },
  onError: () => toastRef.value?.show?.("Xóa thất bại", "error"),
});

// HANDLERS

// Modal
const openModal = () => {
  editingRow.value = null;
  modalVisible.value = true;
};

const closeModal = () => {
  modalVisible.value = false;
  editingRow.value = null;
};

const onSaveModal = (payload) => {
  if (editingRow.value) {
    updateMutation.mutate(
      { id: editingRow.value.workShiftId, payload },
      {
        onSuccess: () => closeModal(),
      }
    );
  } else {
    createMutation.mutate(payload, {
      onSuccess: () => closeModal(),
    });
  }
};

const onSaveAddModal = (payload) => {
  createMutation.mutate(payload);
};

// Row actions
const handleEdit = (row) => {
  editingRow.value = row;
  modalVisible.value = true;
};

const handleDelete = (row) => {
  if (!window.confirm(`Bạn có chắc muốn xóa ca: ${row.workShiftName}?`)) return;
  deleteMutation.mutate(row.workShiftId);
};

const handleDeleteSelected = () => {
  if (!hasSelection.value) {
    toastRef.value?.show?.("Chưa có bản ghi nào được chọn", "info");
    return;
  }
  if (
    !window.confirm(
      `Bạn có chắc muốn xóa ${selectedCount.value} bản ghi đã chọn?`
    )
  )
    return;

  const ids = selectedRows.value.map((row) => row.workShiftId);
  deleteMultipleMutation.mutate(ids, {
    onSuccess: () => {
      clearSelection();
    },
  });
};

const handleDuplicate = (row) => {
  const clone = { ...row, workShiftName: `${row.workShiftName} (bản sao)` };
  delete clone.workShiftId;
  createMutation.mutate(clone);
};

// MUTATIONS CHO ACTIVE/INACTIVE
const setStatusMutation = useMutation({
  mutationFn: ({ ids, status }) => {
    return status === 1 ? setWorkshiftActive(ids) : setWorkshiftInactive(ids);
  },
  onSuccess: (_, { ids, status }) => {
    queryClient.invalidateQueries(["workshifts-paging"]);
    toastRef.value?.show?.(
      ids.length === 1
        ? status === 1
          ? "Đã kích hoạt ca làm việc"
          : "Đã ngừng sử dụng ca làm việc"
        : status === 1
        ? `Đã kích hoạt ${ids.length} ca làm việc`
        : `Đã ngừng sử dụng ${ids.length} ca làm việc`,
      "success"
    );
    clearSelection();
  },
  onError: () => {
    toastRef.value?.show?.("Cập nhật trạng thái thất bại", "error");
  },
});

// SINGLE ROW
const handlePause = (row) => {
  const newStatus = row.status === 1 ? 0 : 1;
  setStatusMutation.mutate({ ids: [row.workShiftId], status: newStatus });
};

// MULTI ROW
const handlePauseSelected = () => {
  if (!hasSelection.value) {
    toastRef.value?.show?.("Chưa có bản ghi nào được chọn", "info");
    return;
  }

  const ids = selectedRows.value.map((row) => row.workShiftId);
  setStatusMutation.mutate({ ids, status: 0 });
};

const handleActivateSelected = () => {
  if (!hasSelection.value) {
    toastRef.value?.show?.("Chưa có bản ghi nào được chọn", "info");
    return;
  }

  const ids = selectedRows.value.map((row) => row.workShiftId);
  setStatusMutation.mutate({ ids, status: 1 });
};

// Selection
const onSelectionChange = (rows) => (selectedRows.value = rows || []);
const clearSelection = () => {
  selectedRows.value = [];
  tableRef.value?.clearSelection?.();
};

// Pagination
const handlePageChange = (page) => (currentPage.value = page);
const handlePageSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
};

// Search debounce
let searchTimeout = null;
const onSearchChange = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
  }, 300);
};

// Reload
const handleReload = () => {
  refetch();
  toastRef.value?.show?.("Đã tải lại dữ liệu", "success");
};

// SORT HANDLER
const handleSortChange = (sortArray) => {
  // Lưu lại sort state để persist qua re-render
  currentSortState.value = sortArray || [];
  
  if (!sortArray || sortArray.length === 0) {
    sortJson.value = "[]";
    return;
  }

  const selectorMap = {
    workShiftName: "WorkShiftName",
    workShiftCode: "WorkShiftCode",
    startTime: "StartTime",
    endTime: "EndTime",
    createdDate: "CreatedDate",
    updatedDate: "UpdatedDate",
    status: "Status",
    workingTime: "WorkingTime",
    breakTime: "BreakTime",
  };

  const sortConfig = sortArray.map(item => ({
    Selector: selectorMap[item.key] || item.key,
    Desc: item.order === "desc",
  }));

  sortJson.value = JSON.stringify(sortConfig);
  
  console.log("Sort JSON:", sortJson.value);
};
</script>

<style scoped>
/*---------------- HEADER & SEARCH ----------------*/
.workshift-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.table-wrapper {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
}
.search-group {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.search-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.search-table {
  height: 27px;
  width: 200px;
  padding: 0 12px;
  border: 1px solid #e5e9f2;
  border-radius: 4px;
  background: #ffffff;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.search-table:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.2);
}

/*---------------- BULK ACTIONS ----------------*/
.bulk-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.actions-divider {
  width: 1px;
  height: 18px;
  background: #e5e9f2;
  margin: 0 2px;
}
.selection-info {
  color: #0f172a;
  font-weight: 400;
  font-size: 13px;
  padding: 2px 8px;
}
.link-clear {
  background: transparent;
  border: none;
  cursor: pointer;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 8px;
  color: green;
}
.link-clear:hover {
  text-decoration: underline;
}
.btn-outline-danger {
  height: 28px;
  padding: 0 12px;
  background: transparent;
  border: 1px solid #ef4444;
  color: #b91c1c;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.btn-outline-danger:hover {
  background: #fee2e2;
  border-color: #dc2626;
}

.btn-outline-success {
  height: 28px;
  padding: 0 12px;
  background: transparent;
  border: 1px solid #22c55e;
  color: #16a34a;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.btn-outline-success:hover {
  background: #dcfce7;
  border-color: #16a34a;
}

/*---------------- TABLE ACTIONS ----------------*/
.table-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #e5e9f2;
  border-radius: 8px;
  background: #ffffff;
  cursor: pointer;
}
.table-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

/*---------------- ICONS ----------------*/
.mi-reload-icon {
  background: url("@/assets/images/MIICON3.svg") no-repeat -422px -18px;
  width: 16px;
  height: 16px;
  transform: scale(0.8);
}
.mi-pause-icon {
  background: url("@/assets/images/MIICON3.svg") no-repeat -177px -1px;
  width: 14px;
  height: 14px;
}

.mi-search-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -1px -1px;
  width: 14px;
  height: 14px;
  transform: scale(0.8);
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #42b983;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: auto;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input-wrapper .mi-search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%) scale(0.9);
  opacity: 0.6;
  pointer-events: none;
}

.search-table {
  height: 27px;
  width: 220px;
  padding: 0 12px 0 32px; /* chừa chỗ cho icon bên trái */
  border: 1px solid #e5e9f2;
  border-radius: 4px;
  background: #ffffff;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}


@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>