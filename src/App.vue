<template>
  <div class="app-container">
    <TheNavBar />
    <div class="main">
      <TheSideBar />
      <div class="content">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<script setup>
import TheNavBar from "./layout/TheNavBar.vue";
import TheSideBar from "./layout/TheSideBar.vue";
import { RouterView } from "vue-router";
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: "Roboto", sans-serif;
}

.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* Navbar */
.navbar {
  background: white;
  border-bottom: 1px solid #eaeaea;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 47.33px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  font-size: 18px;
  font-weight: 700;

  color: #1a1a1a;
  user-select: none;
}

.logo-item {
  background-image: url("https://qtsxcdng1.misacdn.net/assets/pas.ic_production_100px-626a0b65.svg");
  width: 30px;
  height: 30px;
  background-repeat: no-repeat;
  background-size: contain;
  background-position: center;
}

.aplication-logo {
  background: url("@/assets/images/MIICON.svg") no-repeat -3px -36px;
  width: 24px;
  height: 24px;
}

.mi-bell-icon {
  background: url("@/assets/images/MIICON.svg") no-repeat -26px -36px;
  width: 24px;
  height: 24px;
}

.search-input {
  width: 360px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  height: 40px;
  padding: 0 16px;
  font-size: 14px;
  transition: all 0.2s;
  background: #f8f9fa;
  padding: 8px 12px 8px 36px;
}
.search-box i {
  position: absolute;
  top: 20px;
  left: 163px;
}
.search-input:focus {
  outline: none;
  border-color: #007bff;
  background: white;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
}

.btn-primary {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
  cursor: pointer;
}

.navbar-right {
  display: flex;
  align-items: center;
}
.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Main layout */
.main {
  display: flex;
  flex: 1;
  height: calc(100vh - 56px);
}

/* Content */
.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 10px;
  background: #e5e7eb;
  overflow-y: hidden;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.content h2 {
  color: #333;
  font-size: 25px;
}

/* Search bar */
.search-bar {
  display: flex;
  justify-content: flex-start;
  padding: 10px;
  background: white;
  box-shadow: 0 0 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 1px;
  border-radius: 4px;
}

/* Modal Styles */
/* Removed legacy global modal/form styles to avoid conflicts with component-scoped modals */

.search-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.table-btn:hover {
  background: #f5f5f5;
  border-color: #ccc;
}

.search-table {
  height: 27px;
  padding: 0 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 190px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Adjust the name column width to accommodate the avatar */
th:nth-child(2),
td:nth-child(2) {
  width: 200px;
}

.prev,
.next {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.prev:hover:not(:disabled),
.next:hover:not(:disabled) {
  background: #f5f5f5;
  border-color: #999;
}

.prev:disabled,
.next:disabled {
  background: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}

.notification {
  position: fixed;
  top: 20px;
  right: -300px;
  background: #4caf50;
  color: white;
  padding: 15px 20px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: right 0.3s ease;
  z-index: 1000;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.notification.show {
  right: 20px;
}

.notification i {
  font-size: 20px;
}

.btn-confirm {
  background: #dc3545 !important;
}

.btn-confirm:hover {
  background: #c82333 !important;
}

.context-menu {
  position: fixed;
  background: white;
  border-radius: 8px;
  width: 150px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: none;
  z-index: 1000;
  border: 1px solid #e5e9f2;
}

.context-menu-item {
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
  color: #2c3e50;
}

.context-menu-item:first-child {
  border-radius: 8px 8px 0 0;
}

.context-menu-item:last-child {
  border-radius: 0 0 8px 8px;
}

.context-menu-item:hover {
  background: #f8fafc;
}

.context-menu-item i {
  font-size: 14px;
  width: 16px;
}

.context-menu-item[data-action="edit"]:hover {
  color: #3498db;
}

.context-menu-item[data-action="delete"]:hover {
  color: #e74c3c;
}
</style>
