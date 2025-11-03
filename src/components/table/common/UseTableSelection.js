import { ref, computed } from 'vue';

export function useTableSelection(props, emit) {
  const selectedIds = ref([]);

  const idFor = (row, idx) => {
    return row?.CandidateID ?? `r-${idx}`;
  };

  const allSelected = computed(() => {
    return (
      props.data?.length > 0 &&
      props.data.every((row, index) =>
        selectedIds.value.includes(idFor(row, index))
      )
    );
  });

  const emitSelection = () => {
   const selectedRows = (props.data || []).filter((r, i) =>
    selectedIds.value.includes(idFor(r, i))
  );
  emit('selection-change', selectedRows);
  };

  const onSelectionChange = () => {
    emitSelection();
  };

  const toggleSelectAll = (checked) => {
    if (checked) {
      selectedIds.value = props.data.map((r, i) => idFor(r, i));
    } else {
      selectedIds.value = [];
    }
    emitSelection();
  };

  const clearSelection = () => {
    if (selectedIds.value.length === 0) return;
    selectedIds.value = [];
    emitSelection();
  };

  return {
    selectedIds,
    allSelected,
    idFor,
    onSelectionChange,
    toggleSelectAll,
    clearSelection,
  };
}