import { ref, nextTick } from 'vue';

export function useTableMenu() {
  const openMenuIndex = ref(null);
  const actionBtnRefs = ref({});
  const menuPos = ref({ top: 0, left: 0 });

  const toggleRowMenu = (index) => {
    if (openMenuIndex.value === index) {
      openMenuIndex.value = null;
      return;
    }
    openMenuIndex.value = index;
    nextTick(() => {
      updateOpenMenuPos();
    });
  };

  const updateOpenMenuPos = () => {
    const index = openMenuIndex.value;
    if (index === null) return;
    const btn = actionBtnRefs.value[index];
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuEl = document.querySelector('.row-menu-portal');
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    const safePadding = 8;

    let left = rect.left;
    if (menuEl) {
      const menuWidth = menuEl.offsetWidth || 180;
      if (left + menuWidth > viewportWidth - safePadding) {
        left = Math.max(safePadding, rect.right - menuWidth);
      }
      if (left < safePadding) left = safePadding;
    }

    menuPos.value = {
      top: rect.bottom + 6,
      left,
    };
  };

  return {
    openMenuIndex,
    actionBtnRefs,
    menuPos,
    toggleRowMenu,
    updateOpenMenuPos,
  };
}