<template>
  <div class="table-wrapper">
    <div class="table-container" ref="containerRef">
      <table>
        <thead>
          <tr>
            <th class="sticky-select-header">
              <input
                type="checkbox"
                :checked="allSelected"
                @change="toggleSelectAll($event.target.checked)"
                aria-label="Select all"
              />
            </th>
            <th
              v-for="(col, index) in headers"
              :key="index"
              :style="{ width: col.width || 'auto' }"
              class="header-cell"
              @click.stop="toggleHeaderMenu(index, $event)"
            >
              <span class="header-label" :title="col.label">
                {{ col.label }}
                <span v-if="getSortState(index).order" class="sort-icon">
                  <div 
                    :class="getSortState(index).order === 'asc' ? 'mi-arrow-up-icon' : 'mi-arrow-down-icon'"
                  ></div>
                </span>
              </span>

              <button
                v-if="shouldShowFilter(col)"
                class="filter-btn"
                @click.stop="toggleHeaderFilter(index, col, $event)"
                :aria-label="`Lọc ${col.label}`"
                title="Lọc"
              >
                <div class="mi-filter-icon"></div>
              </button>
            </th>
            <th class="sticky-action-header" aria-hidden="true"></th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(row, rowIndex) in data"
            :key="rowIndex"
            :class="{
              'row-selected': selectedIds.includes(idFor(row, rowIndex)),
            }"
            @dblclick="emitRowDblClick(row)"
          >
            <td class="sticky-select" aria-hidden="false">
              <input
                type="checkbox"
                :value="idFor(row, rowIndex)"
                v-model="selectedIds"
                @change="onSelectionChange"
                aria-label="Select row"
              />
            </td>
            <td
              v-for="(col, colIndex) in headers"
              :key="colIndex"
              :style="{
                width: col.width || 'auto',
                textAlign: col.textAlign || 'left',
              }"
              :title="String(row[col.key] ?? '')"
            >
              <slot
                v-if="$slots[col.key]"
                :name="col.key"
                :row="row"
                :value="row[col.key]"
              ></slot>
              <template v-else>
                {{ formatValue(row[col.key], col.type) }}
              </template>
            </td>

            <td class="sticky-action" aria-hidden="true">
              <div
                class="actions-inner"
                :class="{ 'menu-open': openMenuIndex === rowIndex }"
                role="group"
                aria-label="Row actions"
              >
                <button
                  class="btn-action edit"
                  @click="emitEdit(row)"
                  aria-label="Sửa"
                >
                  <div class="mi-pencil-icon"></div>
                </button>
                <button
                  class="btn-action more"
                  @click.stop="toggleRowMenu(rowIndex)"
                  :ref="(el) => (actionBtnRefs[rowIndex] = el)"
                  aria-label="Tùy chọn"
                >
                  <i class="pi pi-ellipsis-v"></i>
                </button>

                <teleport to="body">
                  <div
                    v-if="openMenuIndex === rowIndex"
                    class="row-menu-portal"
                    :style="{
                      top: menuPos.top + 'px',
                      left: menuPos.left + 'px',
                    }"
                    @click.stop
                  >
                    <slot
                      name="row-menu"
                      :row="row"
                      :close="() => (openMenuIndex = null)"
                    >
                    </slot>
                  </div>
                </teleport>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Header filter portal -->
    <TableFilterPanel
      v-if="headerFilterOpenIndex !== null"
      :headers="headers"
      :headerFilterOpenIndex="headerFilterOpenIndex"
      :headerFilterPos="headerFilterPos"
      :headerFilterState="headerFilterState"
      :currentColType="currentColType"
      @close="closeHeaderFilter"
      @apply="applyHeaderFilter"
      @clear="clearHeaderFilter"
    />

    <!-- Header sort menu portal -->
    <teleport to="body">
      <div
        v-if="headerOpenIndex !== null"
        class="header-sort-menu"
        :style="{
          top: headerMenuPos.top + 'px',
          left: headerMenuPos.left + 'px',
        }"
        @click.stop
      >
        <button class="sort-menu-item" @click="onHeaderSortWrapper(null)">
          <div class="mi-close-icon"></div>
          <span>Không sắp xếp</span>
        </button>
        <button class="sort-menu-item" @click="onHeaderSortWrapper('asc')">
          <div class="mi-arrow-up-icon"></div>
          <span>Tăng dần</span>
        </button>
        <button class="sort-menu-item" @click="onHeaderSortWrapper('desc')">
          <div class="mi-arrow-down-icon"></div>
          <span>Giảm dần</span>
        </button>
        
        <div class="menu-divider"></div>

        <button class="sort-menu-item" @click="onHeaderPin(true)">
          <div class="mi-pin-icon"></div>
          <span>Ghim cột</span>
        </button>

        <button class="sort-menu-item" @click="onHeaderPin(false)">
          <div class="mi-unpin-icon"></div>
          <span>Bỏ ghim cột</span>
        </button>


        <template v-if="sortColumns.length > 1">
          <div class="menu-divider"></div>
          <button class="sort-menu-item danger" @click="clearAllSortWrapper">
            <div class="mi-close-icon"></div>
            <span>Xóa tất cả sắp xếp</span>
          </button>
        </template>
      </div>
    </teleport>

    <div class="table-footer">
      <div class="table-info">
        Tổng số: <b>{{ totalRecords || data.length }}</b>
        <span v-if="sortColumns.length > 0" class="sort-info">
          · Sắp xếp: {{ sortColumns.length }} cột
        </span>
      </div>
      <div class="pagination">
        <label class="rows-per-page">
          Số dòng/trang
          <select :value="pageSize" @change="onPageSizeChange">
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
        </label>
        <span class="range-text">
          <b>{{ startRecord }} - {{ endRecord }}</b> /
          {{ totalRecords || data.length }}
        </span>
        <div class="page-controls">
          <button
            class="page-btn"
            :disabled="currentPage === 1"
            @click="goToFirstPage"
            title="Trang đầu"
          >
            «
          </button>
          <button
            class="page-btn"
            :disabled="currentPage === 1"
            @click="goToPrevPage"
            title="Trang trước"
          >
            ‹
          </button>
          <button
            class="page-btn"
            :disabled="currentPage >= totalPages"
            @click="goToNextPage"
            title="Trang sau"
          >
            ›
          </button>
          <button
            class="page-btn"
            :disabled="currentPage >= totalPages"
            @click="goToLastPage"
            title="Trang cuối"
          >
            »
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { useTableSelection } from "./common/UseTableSelection";
import { useTableMenu } from "./common/UseTableMenu";
import { useTableFilter } from "./common/UseTableFilter";
import { useTableSort } from "./common/UseTableSort";
import { formatValue } from "./common/TableFormater";
import TableFilterPanel from "./TableFilter.vue";

const props = defineProps({
  headers: { type: Array, required: true },
  data: { type: Array, required: true, default: () => [] },
  showFilter: { type: [Boolean, Array, Function], default: false },
  currentPage: { type: Number, default: 1 },
  pageSize: { type: Number, default: 20 },
  totalRecords: { type: Number, default: 0 },
  sortState: { type: Array, default: () => [] }, // Nhận sort state từ parent
});

const emit = defineEmits([
  "edit",
  "delete",
  "selection-change",
  "filter",
  "page-change",
  "page-size-change",
  "sort-change",
  "row-dblclick",
]);

// Composables
const {
  selectedIds,
  allSelected,
  idFor,
  onSelectionChange,
  toggleSelectAll,
  clearSelection,
} = useTableSelection(props, emit);

const {
  openMenuIndex,
  actionBtnRefs,
  menuPos,
  toggleRowMenu,
  updateOpenMenuPos,
} = useTableMenu();

const {
  headerFilterOpenIndex,
  headerFilterPos,
  headerFilterState,
  currentColType,
  toggleHeaderFilter,
  closeHeaderFilter,
  applyHeaderFilter,
  clearHeaderFilter,
  shouldShowFilter,
} = useTableFilter(props, emit);

const {
  headerOpenIndex,
  headerMenuPos,
  sortColumns,
  getSortState,
  toggleHeaderMenu,
  onHeaderSort,
  onHeaderPin,
  clearAllSort,
} = useTableSort();

// Đồng bộ sortColumns với props.sortState khi mount và khi props thay đổi
watch(() => props.sortState, (newSortState) => {
  if (!newSortState) return;
  
  // Convert từ format parent (key-based) sang format internal (index-based)
  const newSortColumns = newSortState.map(item => {
    const colIndex = props.headers.findIndex(h => h.key === item.key);
    return {
      index: colIndex,
      order: item.order
    };
  }).filter(item => item.index !== -1);
  
  sortColumns.value = newSortColumns;
}, { immediate: true, deep: true });

const onHeaderSortWrapper = (order) => {
  onHeaderSort(order);
  emitSortChange(); // Emit ngay lập tức
};

const clearAllSortWrapper = () => {
  clearAllSort();
  emitSortChange(); // Emit ngay lập tức
};

const emitSortChange = () => {
  const sortArray = sortColumns.value.map(s => {
    const col = props.headers[s.index];
    return {
      key: col.key,
      order: s.order,
    };
  });
  
  emit("sort-change", sortArray);
};

// Local refs
const containerRef = ref(null);

// Computed for pagination
const totalPages = computed(() => {
  if (!props.totalRecords) return 1;
  return Math.ceil(props.totalRecords / props.pageSize);
});

const startRecord = computed(() => {
  if (!props.data.length) return 0;
  return (props.currentPage - 1) * props.pageSize + 1;
});

const endRecord = computed(() => {
  if (!props.data.length) return 0;
  const end = props.currentPage * props.pageSize;
  return Math.min(end, props.totalRecords || props.data.length);
});

// Pagination handlers
const goToFirstPage = () => {
  if (props.currentPage > 1) {
    emit("page-change", 1);
  }
};

const goToPrevPage = () => {
  if (props.currentPage > 1) {
    emit("page-change", props.currentPage - 1);
  }
};

const goToNextPage = () => {
  if (props.currentPage < totalPages.value) {
    emit("page-change", props.currentPage + 1);
  }
};

const goToLastPage = () => {
  if (props.currentPage < totalPages.value) {
    emit("page-change", totalPages.value);
  }
};

const onPageSizeChange = (event) => {
  const newSize = Number(event.target.value);
  emit("page-size-change", newSize);
};

// Actions
const emitEdit = (row) => emit("edit", row);
const emitRowDblClick = (row) => {
  emit("row-dblclick", row);
};

// Click outside handler
function onClickOutside(e) {
  if (openMenuIndex.value !== null) openMenuIndex.value = null;
  if (headerFilterOpenIndex.value !== null) headerFilterOpenIndex.value = null;
  if (headerOpenIndex.value !== null) headerOpenIndex.value = null;
}

// Lifecycle
onMounted(() => {
  window.addEventListener("click", onClickOutside, false);
  window.addEventListener("resize", updateOpenMenuPos, false);
  window.addEventListener("scroll", updateOpenMenuPos, true);
});

onBeforeUnmount(() => {
  window.removeEventListener("click", onClickOutside, false);
  window.removeEventListener("resize", updateOpenMenuPos, false);
  window.removeEventListener("scroll", updateOpenMenuPos, true);
});

defineExpose({ clearSelection });
</script>

<style scoped>
/* Styles giữ nguyên như cũ + thêm style cho sort priority */
.table-wrapper {
  background: white;
  box-shadow: 0 0 6px rgba(0, 0, 0, 0.05);
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.table-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: auto;
  min-width: 100%;
}

table {
  width: max-content;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 13px;
  overflow-x: auto;
  min-width: 100%;
}

thead th {
  background: #f3f4f6;
  position: sticky;
  top: 0;
  z-index: 2;
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid #ddd;
  color: rgb(67, 67, 67);
  height: 32px;
  border-right: 1px solid #d1d5db;
}

.header-cell {
  cursor: pointer;
  user-select: none;
  position: relative;
}

.filter-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  padding: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease;
  border-radius: 6px;
  cursor: pointer;
}

.header-cell:hover .filter-btn {
  opacity: 1;
  pointer-events: auto;
}

.filter-btn:hover {
  background: #f8fafc;
}

.mi-filter-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -165px -30px;
  width: 14px;
  height: 14px;
}

.header-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.sort-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  margin-left: 6px;
}

.sort-priority {
  font-size: 10px;
  font-weight: 700;
  color: #3b82f6;
  background: #dbeafe;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sort-info {
  color: #3b82f6;
  font-weight: 500;
  font-size: 13px;
}

.sticky-action-header {
  position: sticky;
  right: 0;
  z-index: 4;
  min-width: 88px;
  background: #f0f0f0;
  border-left: 1px solid #e5e9f2;
}

.sticky-select-header {
  position: sticky;
  left: 0;
  z-index: 4;
  width: 40px;
  background: #f3f4f6;
  border-right: 1px solid #e5e9f2;
}

.sticky-select {
  position: sticky;
  left: 0;
  z-index: 10;
  width: 40px;
  text-align: center;
  background: #fff;
  border-right: 1px solid #e5e9f2;
}

th,
td {
  padding: 6px 10px;
  border-bottom: 1px solid #eee;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

tbody tr {
  height: 32px;
}

tbody td {
  padding: 4px 10px;
}

tbody tr:hover {
  background: #e5e7eb;
}

tbody tr.row-selected {
  background: #a4f6d3;
}

tbody tr.row-selected:hover {
  background: #a4f6d3;
}

tbody tr.row-selected .sticky-action {
  background: #a4f6d3;
}

tbody tr:hover .sticky-select {
  background: #e5e7eb;
}

tbody tr.row-selected .sticky-select {
  background: #a4f6d3;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #f8fafc;
  border-top: 1px solid #e5e9f2;
}

.table-info {
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
}

.pagination select {
  padding: 0px 12px;
  border: 1px solid #e5e9f2;
  border-radius: 6px;
  font-size: 14px;
  color: #1e293b;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 80px;
}

.rows-per-page select {
  width: 72px;
}

.range-text {
  color: #0f172a;
}

.page-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  min-width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e9f2;
  border-radius: 6px;
  background: white;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.page-btn:disabled {
  background: #f8fafc;
  color: #94a3b8;
  cursor: not-allowed;
  opacity: 0.5;
}

.sticky-action {
  position: sticky;
  right: 0;
  z-index: 20;
  text-align: center;
  min-width: 88px;
  background: #fff;
  border-left: 1px solid #e5e9f2;
}

.actions-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 50%;
  padding: 0;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-action.edit,
.btn-action.more {
  background-color: #fff;
}

tbody tr:hover .sticky-action {
  background: #e5e7eb;
}

:global(.row-menu-portal) {
  position: fixed;
  background: #fff;
  border: 1px solid #e5e9f2;
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  padding: 6px;
  z-index: 99999;
}

:global(.row-menu-item) {
  display: flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  color: #1e293b;
  cursor: pointer;
  font-size: 13px;
  width: auto;
}

:global(.row-menu-item:hover) {
  background: #f8fafc;
}

:global(.row-menu-item.danger) {
  color: #c0392b;
}

.mi-pencil-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -273px -2px;
  width: 13px;
  height: 12px;
}

.sticky-select-header input[type="checkbox"],
.sticky-select input[type="checkbox"] {
  display: block;
  margin: 0 auto;
  position: relative;
  top: 1px;
}

.header-sort-menu {
  position: fixed;
  background: white;
  border: 1px solid #e5e9f2;
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  padding: 6px;
  z-index: 99999;
  min-width: 180px;
}

.sort-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: transparent;
  color: #1e293b;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s ease;
}

.sort-menu-item:hover {
  background: #f8fafc;
}

.sort-menu-item.danger {
  color: #dc2626;
}

.menu-divider {
  height: 1px;
  background: #e5e9f2;
  margin: 4px 0;
}

.mi-close-icon {
  background: url("@/assets/images/MIICON3.svg") no-repeat -177px -1px;
  width: 14px;
  height: 14px;
}

.mi-arrow-up-icon {
  background: url("@/assets/images/MIICON3.svg") no-repeat -515px -2px;
  width: 14px;
  height: 14px;
}

.mi-arrow-down-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -531px -2px;
  width: 14px;
  height: 14px;
}

.mi-pin-icon {
  background: url("@/assets/images/MIICON3.svg") no-repeat -435px -2px;
  width: 14px;
  height: 14px;
}

.mi-unpin-icon {
  background: url("@/assets/images/MIICON3.svg") no-repeat -593px -1px;
  width: 14px;
  height: 14px;
}
</style>