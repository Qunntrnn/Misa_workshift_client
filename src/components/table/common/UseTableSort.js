import { ref } from 'vue';

export function useTableSort() {
  const headerOpenIndex = ref(null);
  const headerMenuPos = ref({ top: 0, left: 0 });
  
  // Lưu mảng các cột đang sort với thứ tự ưu tiên
  // VD: [{ index: 1, order: 'asc' }, { index: 3, order: 'desc' }]
  const sortColumns = ref([]);

  // Computed để hiển thị icon và số thứ tự trên header
  const getSortState = (colIndex) => {
    const found = sortColumns.value.find(s => s.index === colIndex);
    if (!found) return { order: null, priority: null };
    
    const priority = sortColumns.value.length > 1 
      ? sortColumns.value.indexOf(found) + 1 
      : null;
    
    return { order: found.order, priority };
  };

  const toggleHeaderMenu = (index, event) => {
    if (headerOpenIndex.value === index) {
      headerOpenIndex.value = null;
      return;
    }

    headerOpenIndex.value = index;
    const rect = event.currentTarget.getBoundingClientRect();
    headerMenuPos.value = {
      top: rect.bottom + window.scrollY + 4,
      left: rect.left + window.scrollX,
    };
  };

  const onHeaderSort = (order) => {
    const currentIndex = headerOpenIndex.value;
    
    if (order === null) {
      // Xóa sort của cột này
      sortColumns.value = sortColumns.value.filter(s => s.index !== currentIndex);
    } else {
      const existingIndex = sortColumns.value.findIndex(s => s.index === currentIndex);
      
      if (existingIndex >= 0) {
        // Update order của cột đã có
        sortColumns.value[existingIndex].order = order;
      } else {
        // Thêm cột mới vào danh sách sort
        sortColumns.value.push({ index: currentIndex, order });
      }
    }
    
    headerOpenIndex.value = null;
  };

  const onHeaderPin = (pinned) => {
    console.log('Pin column:', headerOpenIndex.value, pinned);
    headerOpenIndex.value = null;
  };

  const clearAllSort = () => {
    sortColumns.value = [];
  };

  return {
    headerOpenIndex,
    headerMenuPos,
    sortColumns,
    getSortState,
    toggleHeaderMenu,
    onHeaderSort,
    onHeaderPin,
    clearAllSort,
  };
}