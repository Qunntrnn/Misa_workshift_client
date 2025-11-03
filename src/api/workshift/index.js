import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7064/api/workshift",
});

export const getWorkshifts = async () => {
  const res = await api.get("/");
  return res.data;
};

export const deleteWorkshift = async (id) => {
  const res = await api.delete(`/${id}`);
  return res.data;
};

export const createWorkshift = async (data) => {
  const res = await api.post("/", data);
  return res.data;
};

export const updateWorkshift = async (id, data) => {
  const res = await api.put(`/${id}`, data);
  return res.data;
};

export const getWorkshiftById = async (id) => {
  const res = await api.get(`/${id}`);
  return res.data;
}

// Sửa lại hàm paging để khớp với backend C#
export const pagingWorkshift = async (pageIndex = 1, pageSize = 20, filter = "", sortJson = "[]") => {
  const params = {
    pageIndex,
    pageSize,
    filter,  // Backend nhận 'filter' không phải 'searchText'
    sort: sortJson, 
  };
  const res = await api.get("/paging", { params });
  return res.data;
};

export const deleteMultipleWorkshifts = async (ids = []) => {
  if (!ids.length) return null; 

  const res = await api.post("/delete-multiple", ids);
  return res.data;
};

export const setWorkshiftInactive = async (ids) => {
  const idArray = Array.isArray(ids) ? ids : [ids];
  const response = await api.post('/inactive', { ids: idArray });
  return response.data;
};

export const setWorkshiftActive = async (ids) => {
  const idArray = Array.isArray(ids) ? ids : [ids];
  const response = await api.post('/active', { ids: idArray });
  return response.data;
};

export const exportWorkshiftExcel = async () => {
  const response = await api.get("/export/excel", {
    responseType: "blob", // Quan trọng: để axios trả về file nhị phân
  });

  const blob = new Blob([response.data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "WorkShift.xlsx";
  link.click();
  window.URL.revokeObjectURL(url);
};

