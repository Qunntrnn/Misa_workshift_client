<template>
  <div class="navbar">
    <div class="navbar-left">
      <div class="aplication-logo"></div>
      <div class="logo-item"></div>
      <h1 class="logo">Sản xuất</h1>
      <div class="company-info">
        <span class="company-text"
          >(SMECloud) VĂN PHÒNG ĐẠI DIỆN CÔNG TY CỔ PHẦN MISA TẠI H...</span
        >
        <i class="pi pi-chevron-down dropdown-arrow"></i>
      </div>
    </div>
    <div class="navbar-right">
      <div class="navbar-icons">
        <div
          style="border-right: 1px solid rgb(189, 189, 189); padding-right: 8px"
          class="icon-btn"
        >
          <div @click="handleExport" v-bind="props" class="mi-download-icon"></div>
          <v-tooltip activator="parent" location="bottom">Xuất excel</v-tooltip>
        </div>
        <div class="icon-btn" style="margin-right: 4px">
          <div class="mi-package-icon"></div>
        </div>
        <div class="icon-btn"><div class="mi-add-user-icon"></div></div>
        <div class="icon-btn"><div class="mi-bell-icon"></div></div>
        <div class="icon-btn"><div class="mi-question-icon"></div></div>
        <div class="icon-btn"><div class="mi-dots-circle-icon"></div></div>
        <div class="icon-btn"><div class="mi-knowledge-icon"></div></div>
        <div class="avatar-container">
          <div class="avatar">
            <img
              src="https://ui-avatars.com/api/?name=Admin&background=random"
              alt="User Avatar"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { exportWorkshiftExcel } from "@/api/workshift";
import "primeicons/primeicons.css";


const handleExport = async () => {
  try {
    await exportWorkshiftExcel();
  } catch (error) {
    console.error("Xuất Excel thất bại:", error);
  }
};

</script>

<style scoped>
.navbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.company-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 37px;
}

.company-text {
  font-size: 13px;
  font-weight: 650;
  color: #1a1a1a;
  white-space: nowrap;
}

.dropdown-arrow {
  font-size: 12px;
  color: #666;
  cursor: pointer;
}

.dropdown-arrow:hover {
  color: #333;
}

.navbar-right {
  display: flex;
  align-items: center;
}

.navbar-icons {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.icon-btn:first-child {
  margin-right: 8px;
}

.mi-package-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -833px -1px;
  width: 14px;
  height: 14px;
  transform: scale(1.5);
}

.mi-add-user-icon {
  background: url("@/assets/images/MI-ADD-USER-ICON.svg") no-repeat center
    center;
  background-size: 24px 24px;
  width: 24px;
  height: 24px;
}

.mi-bell-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -26px -36px;
  width: 24px;
  height: 24px;
}

.mi-question-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -50px -36px;
  width: 24px;
  height: 24px;
}

.mi-dots-circle-icon {
  background: url("@/assets/images/MIICON2.svg") no-repeat -10px -427px;
  width: 24px;
  height: 24px;
}

.mi-knowledge-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -74px -36px;
  width: 24px;
  height: 24px;
}

.mi-download-icon {
  background: url("@/assets/images/MIICON3.svg") no-repeat -746px -38px;
  width: 24px;
  height: 24px;
}

.avatar-container {
  margin-left: 8px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  padding: 3px;
  cursor: pointer;
  background: conic-gradient(rgb(65, 146, 255) 80%, rgb(245, 34, 45) 80%);
}

.avatar:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: scale(1.05);
}

.avatar img {
  width: 100%;
  height: 100%;
  max-width: 24px;
  max-height: 24px;
  border-radius: 50%;
}
</style>
