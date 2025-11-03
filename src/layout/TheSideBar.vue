<template>
  <aside :class="['sidebar', { collapsed: isCollapsed }]">
    <div class="sidebar-content">
      <ul>
        <li
          v-for="(item, index) in menuItems"
          :key="index"
          :class="{
            active: isParentActive(item),
            open: openMenus.includes(index),
          }"
          @mouseenter="showPopup(index, $event)"
          @mouseleave="hidePopup"
        >
          <div
            class="menu-link"
            @click="
              item.children && item.label !== 'Danh mục khác'
                ? toggleSubMenu(index)
                : setActive(item.path)
            "
          >
            <span
              v-if="item.spriteClass"
              class="mi-sprite"
              :class="item.spriteClass"
            ></span>
            <i v-else :class="['pi', item.icon]"></i>
            <span v-if="!isCollapsed">{{ item.label }}</span>
            <span
              v-if="
                item.children && !isCollapsed && item.label !== 'Danh mục khác'
              "
              class="mi-sprite"
              :class="
                openMenus.includes(index) ? 'mi-chevron-up' : 'mi-chevron-down'
              "
              style="margin-left: auto " 
            ></span>
            <span
              v-if="item.label === 'Danh mục khác' && !isCollapsed"
              class="mi-sprite mi-chevron-right"
              style="margin-left: auto"
            ></span>
          </div>

          <!-- Menu con (dạng mở rộng khi không collapse) -->
          <ul
            v-if="
              item.children &&
              openMenus.includes(index) &&
              !isCollapsed &&
              item.label !== 'Danh mục khác'
            "
            class="submenu"
          >
            <li
              v-for="(child, cIdx) in item.children"
              :key="cIdx"
              :class="{ active: activeItem === child.path }"
            >
              <router-link
                :to="child.path"
                class="submenu-link"
                @click="setActive(child.path)"
              >
                <span class="mi-sprite mi-subitem-icon"></span>
                <span>{{ child.label }}</span>
              </router-link>
            </li>
          </ul>
        </li>
      </ul>

      <!-- Nút thu gọn trong scroll area -->
      <div class="collapse-button-container">
        <button class="sidebar-collapse" @click="toggleCollapse">
          <div class="mi-collapse-icon"></div>
          <span v-if="!isCollapsed">Thu gọn</span>
        </button>
      </div>
    </div>

    <!-- Popup submenu (hover) -->
    <div
      v-if="popup.visible && popup.items.length"
      class="popup-submenu"
      :class="{
        'collapsed-mode': isCollapsed,
        'multi-column': popup.isMultiColumn,
      }"
      :style="{ top: popup.top + 'px' }"
      @mouseenter="cancelHidePopup"
      @mouseleave="hidePopup"
    >
      <template v-if="popup.isMultiColumn">
        <!-- Multi-column layout for "Danh mục khác" -->
        <div class="popup-column">
          <div class="popup-column-header">Đối tượng</div>
          <div
            v-for="(child, idx) in popup.items.slice(0, 3)"
            :key="idx"
            class="popup-item"
            @click="setActive(child.path)"
          >
            <router-link :to="child.path" class="popup-link">
              <span class="mi-sprite mi-subitem-icon"></span>
              <span>{{ child.label }}</span>
            </router-link>
          </div>
        </div>
        <div class="popup-column">
          <div class="popup-column-header">Lịch làm việc</div>
          <div
            v-for="(child, idx) in popup.items.slice(3, 6)"
            :key="idx + 3"
            class="popup-item"
            @click="setActive(child.path)"
          >
            <router-link :to="child.path" class="popup-link">
              <span class="mi-sprite mi-subitem-icon"></span>
              <span>{{ child.label }}</span>
            </router-link>
          </div>
        </div>
        <div class="popup-column">
          <div class="popup-column-header">Khác</div>
          <div
            v-for="(child, idx) in popup.items.slice(6)"
            :key="idx + 6"
            class="popup-item"
            @click="setActive(child.path)"
          >
            <router-link :to="child.path" class="popup-link">
              <span class="mi-sprite mi-subitem-icon"></span>
              <span>{{ child.label }}</span>
            </router-link>
          </div>
        </div>
      </template>
      <template v-else>
        <!-- Single column layout for other menus -->
        <div
          v-for="(child, idx) in popup.items"
          :key="idx"
          class="popup-item"
          @click="setActive(child.path)"
        >
          <router-link :to="child.path" class="popup-link">
            <span class="mi-sprite mi-subitem-icon"></span>
            <span>{{ child.label }}</span>
          </router-link>
        </div>
      </template>
    </div>
  </aside>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
/* PrimeIcons removed; using sprite icons instead */

const route = useRoute();
const isCollapsed = ref(false);
const activeItem = ref(route.path);
const openMenus = ref([]);
const popup = ref({ visible: false, items: [], top: 0, isMultiColumn: false });

const menuItems = [
  { label: "Tổng quan", spriteClass: "mi-home-icon", path: "/bao-cao" },
  { label: "Đơn đặt hàng", spriteClass: "mi-cart-icon", path: "/bao-cao" },
  {
    label: "Kế hoạch sản xuất",
    spriteClass: "mi-plan-icon",
    children: [
      {
        label: "Yêu cầu kiểm tra",
        icon: "pi-arrow-left",
        path: "/kiem-tra-chat-luong/yeu-cau-kiem-tra",
      },
      {
        label: "Phiếu kiểm tra",
        icon: "pi-file",
        path: "/kiem-tra-chat-luong/phieu-kiem-tra",
      },
    ],
  },
  {
    label: "Điều phối và thực thi",
    spriteClass: "mi-plantime-icon",
    children: [
      {
        label: "Tiêu chí chất lượng",
        icon: "pi-check",
        path: "/tieu-chuan/tieu-chi-chat-luong",
      },
      {
        label: "Nhóm tiêu chí chất lượng",
        icon: "pi-users",
        path: "/tieu-chuan/nhom-tieu-chi-chat-luong",
      },
      {
        label: "Phương pháp chọn mẫu",
        icon: "pi-cog",
        path: "/tieu-chuan/phuong-phap-chon-mau",
      },
      {
        label: "Bộ tiêu chuẩn kiểm tra chất lượng",
        icon: "pi-list",
        path: "/tieu-chuan/bo-tieu-chuan-kiem-tra",
      },
      {
        label: "Lỗi kiểm tra chất lượng",
        icon: "pi-times-circle",
        path: "/tieu-chuan/loi-kiem-tra-chat-luong",
      },
      {
        label: "Nhóm lỗi kiểm tra chất lượng",
        icon: "pi-exclamation-triangle",
        path: "/tieu-chuan/nhom-loi-kiem-tra",
      },
    ],
  },
  {
    label: "Kho vật tư",
    spriteClass: "mi-warehouse-icon",
    children: [
      {
        label: "Danh mục vật tư",
        icon: "pi-list",
        path: "/kho-vat-tu/danh-muc",
      },
      { label: "Nhập kho", icon: "pi-plus", path: "/kho-vat-tu/nhap-kho" },
      { label: "Xuất kho", icon: "pi-minus", path: "/kho-vat-tu/xuat-kho" },
    ],
  },
  { label: "Báo cáo", spriteClass: "mi-report-icon", path: "/bao-cao" },
  {
    label: "Sản phẩm, NVL",
    spriteClass: "mi-product-icon",
    children: [
      {
        label: "Danh mục sản phẩm",
        icon: "pi-list",
        path: "/san-pham/danh-muc",
      },
      {
        label: "Nguyên vật liệu",
        icon: "pi-cube",
        path: "/san-pham/nguyen-vat-lieu",
      },
    ],
  },
  {
    label: "Quy trình sản xuất",
    spriteClass: "mi-process-icon",
    children: [
      { label: "Quy trình", icon: "pi-list", path: "/quy-trinh/danh-sach" },
      {
        label: "Công đoạn",
        icon: "pi-step-forward",
        path: "/quy-trinh/cong-doan",
      },
    ],
  },
  {
    label: "Năng lực sản xuất",
    spriteClass: "mi-capacity-icon",
    children: [
      { label: "Máy móc thiết bị", icon: "pi-cog", path: "/nang-luc/may-moc" },
      { label: "Nhân lực", icon: "pi-users", path: "/nang-luc/nhan-luc" },
    ],
  },
  {
    label: "Danh mục khác",
    spriteClass: "mi-more-icon",
    children: [
      {
        label: "Khách hàng",
        icon: "pi-users",
        path: "/danh-muc-khac/khach-hang",
      },
      {
        label: "Nhân viên",
        icon: "pi-user",
        path: "/danh-muc-khac/nhan-vien",
      },
      {
        label: "Đối tượng tập hợp chi phí",
        icon: "pi-calculator",
        path: "/danh-muc-khac/doi-tuong-tap-hop-chi-phi",
      },
      {
        label: "Ca làm việc",
        icon: "pi-clock",
        path: "/other/workshift",
      },
      {
        label: "Ngày nghỉ",
        icon: "pi-calendar-times",
        path: "/danh-muc-khac/ngay-nghi",
      },

      {
        label: "Ngày làm việc",
        icon: "pi-building",
        path: "/danh-muc-khac/ngay-lam-viec",
      },
      {
        label: "Cơ cấu tổ chức",
        icon: "pi-sitemap",
        path: "/danh-muc-khac/co-cau-to-chuc",
      },
      {
        label: "Kho",
        icon: "pi-building",
        path: "/danh-muc-khac/kho",
      },
      {
        label: "Đơn vị tính",
        icon: "pi-ruler",
        path: "/danh-muc-khac/don-vi-tinh",
      },
      {
        label: "Lý do dừng công việc",
        icon: "pi-pause-circle",
        path: "/danh-muc-khac/ly-do-dung-cong-viec",
      },
    ],
  },
  {
    label: "Thiết lập",
    spriteClass: "mi-setting-icon",
    children: [
      {
        label: "Cài đặt hệ thống",
        icon: "pi-sliders-h",
        path: "/thiet-lap/cai-dat",
      },
      { label: "Người dùng", icon: "pi-user", path: "/thiet-lap/nguoi-dung" },
    ],
  },
];

onMounted(() => {
  const saved = localStorage.getItem("sidebarCollapsed");
  if (saved !== null) {
    isCollapsed.value = saved === "true";
  }
});

let hideTimeout = null;
function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value;
  popup.value.visible = false;
  if (isCollapsed.value) openMenus.value = [];
  localStorage.setItem("sidebarCollapsed", isCollapsed.value);
}


function toggleSubMenu(index) {
  const item = menuItems[index];
  if (item.label === "Danh mục khác") return; 

  if (openMenus.value.includes(index)) {
    openMenus.value = openMenus.value.filter((i) => i !== index);
  } else {
    openMenus.value.push(index);
  }
}

function setActive(path) {
  activeItem.value = path;
  popup.value.visible = false;
}

function isParentActive(item) {
  if (item.path && activeItem.value === item.path) return true;
  if (item.children && item.label !== "Danh mục khác") {
    return item.children.some((child) => activeItem.value === child.path);
  }
  return false;
}

function showPopup(index, event) {
  const item = menuItems[index];
  if (!item.children) return;
  if (!isCollapsed.value && item.label !== "Danh mục khác") return;

  const rect = event.currentTarget.getBoundingClientRect();

  clearTimeout(hideTimeout);
  popup.value = {
    visible: true,
    items: item.children,
    top: rect.top - 8,
    isMultiColumn: item.label === "Danh mục khác",
  };
}

function hidePopup() {
  hideTimeout = setTimeout(() => {
    popup.value.visible = false;
  }, 150);
}

function cancelHidePopup() {
  clearTimeout(hideTimeout);
}

// spriteClass đã được cấu hình trực tiếp trong từng phần tử menuItems ở trên

watch(
  () => route.path,
  (newPath) => (activeItem.value = newPath)
);
</script>

<style scoped>
.sidebar {
  width: 234px;
  background: #111827;
  color: #fff;
  padding: 12px 0 0 0;
  position: relative;
  border-right: 1px solid #333;
  height: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.sidebar.collapsed {
  width: 56px;
}

.sidebar-content {
  flex: 1;
  min-height: 0;
}

.sidebar ul {
  list-style: none;
  padding: 0 8px;
  margin: 0;
}

.sidebar li {
  border-radius: 6px;
  margin-bottom: 2px;
  position: relative;
}

.menu-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  color: #9ca3af;
  font-size: 13px;
  border-radius: 6px;
  transition: all 0.2s ease;
  font-weight: 500;
}

.mi-sprite {
  display: inline-block;
  flex: 0 0 auto;
}

/* Chevron icons (expand/collapse) */
.mi-chevron-down {
  background: url("@/assets/images/MIICON2.svg") no-repeat -63px -33px;
  width: 12px;
  height: 12px;
}
.mi-chevron-up {
  background: url("@/assets/images/MIICON2.svg") no-repeat -89px -33px;
  width: 12px;
  height: 12px;
}
.mi-chevron-right {
  background: url("@/assets/images/MIICON2.svg") no-repeat -39px -31px;
  width: 12px;
  height: 12px;
}

.menu-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.sidebar li.active > .menu-link {
  background: #10b981;
  color: #fff;
  font-weight: 500;
}

/* Submenu */
.submenu {
  padding-left: 20px;
  margin-top: 2px;
}

.submenu-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.submenu-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.submenu li.active > .submenu-link {
  background: rgba(16, 185, 129, 0.2);
  color: #fff;
  font-weight: 500;
}

.submenu li.active > .submenu-link i {
  opacity: 1;
}

.collapse-button-container {
  padding: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-collapse {
  width: 100%;
  height: 40px;
  border-radius: 6px;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  border: none;
}

.sidebar-collapse:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.sidebar.collapsed .sidebar-collapse {
  justify-content: center;
}

/* Khi collapse */
.sidebar.collapsed .menu-link {
  justify-content: center;
  padding: 14px 0;
}

/* Popup submenu */
.popup-submenu {
  position: fixed;
  left: 256px; /* cách sidebar expanded 16px */
  background: #111827;
  border-radius: 6px;
  padding: 8px 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  z-index: 999;
  max-width: fit-content;
  font-size: 12px;
  border: 1px solid #333;
  min-width: 200px;
}

.popup-submenu.collapsed-mode {
  left: 66px; /* cách sidebar collapsed 10px */
}

.popup-submenu.multi-column {
  display: flex;
  gap: 0;
  min-width: 450px;
  padding: 12px 8px;
}

.popup-column {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.popup-column-header {
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.popup-item {
  padding: 0;
}

.popup-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  border-radius: 4px;
  margin: 2px;
  font-size: 12px;
}

.popup-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.popup-submenu.multi-column .popup-link {
  padding: 6px 12px;
  margin: 1px;
  font-size: 12px;
}

.popup-submenu.multi-column .popup-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.popup-submenu.multi-column .popup-item {
  margin-bottom: 2px;
}
/* Ẩn icon của submenu mặc định */
.submenu-link .mi-subitem-icon {
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

/* Khi hover vào từng dòng con thì hiện icon lên */
.submenu-link:hover .mi-subitem-icon {
  opacity: 1;
  transform: translateX(0);
}

.popup-link .mi-subitem-icon {
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.popup-link:hover .mi-subitem-icon {
  opacity: 1;
  transform: translateX(0);
}

/* Custom scrollbar */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

.sidebar::-webkit-scrollbar-thumb:active {
  background: rgba(255, 255, 255, 0.4);
}

/* Ẩn mũi tên ở 2 đầu thanh scroll */
.sidebar::-webkit-scrollbar-button {
  display: none;
}

/* Firefox scrollbar */
.sidebar {
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.15) rgba(255, 255, 255, 0.05);
}

.mi-collapse-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -142px -18px;
  width: 16px;
  height: 16px;
  color: rgb(255, 255, 255);
}

.mi-home-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -9px -10px;
  width: 14px;
  height: 14px;
}

.mi-cart-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -347px -89px;
  width: 14px;
  height: 14px;
}

.mi-plan-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -35px -9px;
  width: 14px;
  height: 14px;
}

.mi-plantime-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -61px -9px;
  width: 14px;
  height: 14px;
}

.mi-warehouse-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -87px -10px;
  width: 14px;
  height: 14px;
}

.mi-report-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -217px -9px;
  width: 14px;
  height: 14px;
}

.mi-product-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -139px -9px;
  width: 14px;
  height: 14px;
}

.mi-process-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -165px -9px;
  width: 14px;
  height: 14px;
}

.mi-capacity-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -193px -9px;
  width: 14px;
  height: 14px;
}

.mi-more-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -243px -10px;
  width: 14px;
  height: 14px;
}

.mi-setting-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -269px -9px;
  width: 14px;
  height: 14px;
}

/* Sub item bullet/icon */
.mi-subitem-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -63px -71px;
  width: 12px;
  height: 12px;
}
</style>
