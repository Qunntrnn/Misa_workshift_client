import { ref, computed } from 'vue';

export function useTableFilter(props, emit) {
  const headerFilterOpenIndex = ref(null);
  const headerFilterPos = ref({ top: 0, left: 0 });
  const headerFilterState = ref({
    operator: 'contains',
    value: '',
    from: null,
    to: null,
  });

  const currentColType = computed(() => {
    const idx = headerFilterOpenIndex.value;
    return props.headers[idx]?.type || 'text';
  });

  const headerFilterOptions = computed(() => {
    const idx = headerFilterOpenIndex.value;
    if (idx === null) return [];
    const col = props.headers[idx];
    if (!col) return [];
    
    if (Array.isArray(col.options) && col.options.length) {
      return col.options.map((o) => 
        (typeof o === 'object' ? o.value ?? o.key ?? o.label : o)
      );
    }
    
    const key = col.key;
    if (!key) return [];
    const set = new Set();
    props.data.forEach((r) => {
      if (r[key] != null) set.add(r[key]);
    });
    return Array.from(set);
  });

  const toggleHeaderFilter = (index, col, evt) => {
    if (headerFilterOpenIndex.value === index) {
      headerFilterOpenIndex.value = null;
      return;
    }
    headerFilterOpenIndex.value = index;

    const t = col?.type || 'text';
    if (t === 'number') {
      headerFilterState.value = { operator: 'equals', value: null, from: null, to: null };
    } else if (t === 'status') {
      headerFilterState.value = { operator: 'equals', value: [] };
    } else if (t === 'date' || t === 'datetime') {
      headerFilterState.value = { operator: 'on', value: '', from: '', to: '' };
    } else {
      headerFilterState.value = { operator: 'contains', value: '', from: null, to: null };
    }

    const rect = (evt.currentTarget || evt.target).getBoundingClientRect();
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    const safePadding = 8;
    const approxWidth = 340;
    let left = rect.left;
    if (left + approxWidth > viewportWidth - safePadding) {
      left = Math.max(safePadding, rect.right - approxWidth);
    }
    headerFilterPos.value = { top: rect.bottom + 8, left };
  };

  const closeHeaderFilter = () => {
    headerFilterOpenIndex.value = null;
  };

  const applyHeaderFilter = () => {
    if (headerFilterOpenIndex.value === null) return;
    const col = props.headers[headerFilterOpenIndex.value];

    const op = headerFilterState.value.operator;
    const payload = { column: col, operator: op };

    if (op === 'between') {
      payload.from = headerFilterState.value.from;
      payload.to = headerFilterState.value.to;
    } else {
      payload.value = headerFilterState.value.value;
    }

    emit('filter', payload);
    headerFilterOpenIndex.value = null;
  };

  const clearHeaderFilter = () => {
    if (headerFilterOpenIndex.value === null) return;
    const col = props.headers[headerFilterOpenIndex.value];
    emit('filter', { column: col, operator: null, value: null });
    headerFilterOpenIndex.value = null;
  };

  const shouldShowFilter = (col) => {
    const cfg = props.showFilter;
    if (typeof cfg === 'boolean') return cfg;
    if (Array.isArray(cfg)) return cfg.includes(col.key);
    if (typeof cfg === 'function') {
      try {
        return !!cfg(col);
      } catch (e) {
        return false;
      }
    }
    return false;
  };

  return {
    headerFilterOpenIndex,
    headerFilterPos,
    headerFilterState,
    currentColType,
    headerFilterOptions,
    toggleHeaderFilter,
    closeHeaderFilter,
    applyHeaderFilter,
    clearHeaderFilter,
    shouldShowFilter,
  };
}