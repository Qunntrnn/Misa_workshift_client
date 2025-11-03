<template>
  <main class="content">
    <div class="content-header">
      <h2>Ứng viên</h2>
      <div class="header-actions">
        <Button type="primary" label="Thêm" @click="openModal" />
       
      </div>
    </div>

    <div class="search-bar">
      <div class="search-group">
         <button class="btn-danger" @click="handleDeleteSelected" :disabled="!hasSelection">
          Xoá {{ selectedRows.length }} ứng viên đã chọn
        </button>
        <input
          type="text"
          id="tableSearch"
          placeholder="Tìm kiếm ứng viên..."
          class="search-table"
          v-model="searchText"
        />
        <button class="table-btn"><i class="pi pi-filter"></i></button>
        <button class="table-btn"><i class="pi pi-file-excel"></i></button>
        <button class="table-btn"><i class="pi pi-cog"></i></button>
      </div>
    </div>

    <Table
      :headers="tableHeaders"
      :data="filteredData"
      @edit="handleEdit"
      @delete="handleDelete"
      @selection-change="onSelectionChange"
    >
      <template #OfferStatus="{ value }">
      <span
        :style="{
          color: Number(value) === 1 ? 'green' : 'red',
          fontWeight: '600'
        }"
      >
        {{ Number(value) === 1 ? 'Đạt' : 'Không đạt' }}
      </span>
    </template>
    </Table>

    <Modal v-if="isModalOpen" :candidate="selectedCandidate" @close="closeModal" @save="upsertCandidate" />

    <!-- Toast  -->
    <Toast ref="toastRef" />
  </main>
  
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import Table from '../../components/table/Table.vue'
import Button from '../../components/button/Button.vue'
import Modal from '@/Views/candidate/CandidateModal.vue'
import Toast from '@/components/toast/Toast.vue'
import 'primeicons/primeicons.css'

import { CandidateService } from '@/data/candidate.js' // <-- dùng service

const service = new CandidateService()

const isModalOpen = ref(false)
const selectedCandidate = ref(null)
const toastRef = ref(null)
const selectedRows = ref([])

const openModal = () => {
  selectedCandidate.value = null
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
  selectedCandidate.value = null
  selectedRows.value = []
}

const tableHeaders = [
 { key: "CandidateName", label: "Tên ứng viên",type : 'text', width: '150px' },
  { key: "Email", label: "Email" , type: 'text', width: '200px'},
  { key: "Mobile", label: "Số điện thoại", type: 'text', width: '120px' },
  { key: "JobPositionName", label: "Vị trí", type: 'text', width: '200px' },
  { key: "RecruitmentName", label: "Chiến dịch", type: 'text' },
  {
  key: 'OfferStatus',
  label: 'Trạng thái',
  type: 'status',
  width: '100px',

},
  { key: "ApplyDate", label: "Ngày ứng tuyển", type:'date', width: '150px' },
  { key: "AreaName", label: "Khu vực", type: 'text',width: '120px' }
];

const sampleData = [
  {
    CandidateID: 593265,
    CandidateName: "Tạ Long Khánh",
    Email: "trangthu.tester@gmail.com",
    Mobile: "0987654321",
    JobPositionName: "QC /Tester/Kiểm thử phần mềm",
    RecruitmentName: "QC/Tester HN, HCM Quý 3.2025",
    OfferStatus: 1,
    ApplyDate: "2025-08-19T10:01:31.379+07:00",
    AttractivePersonnel: "Dương Thị Thảo",
    AreaName: "Hà Nội"
  },
  {
    CandidateID: 593266,
    CandidateName: "Nguyễn Thị Mai",
    Email: "mai.nguyen@example.com",
    Mobile: "0912345678",
    JobPositionName: "Frontend Developer",
    RecruitmentName: "Tuyển dụng IT Fresher 2025",
    OfferStatus: 2,
    ApplyDate: "2025-07-10T09:15:21.200+07:00",
    AttractivePersonnel: "Nguyễn Hữu An",
    AreaName: "TP. Hồ Chí Minh"
  },
  {
    CandidateID: 593267,
    CandidateName: "Trần Văn Hùng",
    Email: "hung.tran@example.com",
    Mobile: "0905123123",
    JobPositionName: "Backend Developer",
    RecruitmentName: "Dự án Core Banking 2025",
    OfferStatus: 0,
    ApplyDate: "2025-09-05T15:42:11.555+07:00",
    AttractivePersonnel: "Phạm Thị Tuyết",
    AreaName: "Đà Nẵng"
  },
  {
    CandidateID: 593268,
    CandidateName: "Phạm Minh Anh",
    Email: "anh.pham@example.com",
    Mobile: "0981122334",
    JobPositionName: "UI/UX Designer",
    RecruitmentName: "Thiết kế trải nghiệm người dùng",
    OfferStatus: 1,
    ApplyDate: "2025-10-01T08:20:00.000+07:00",
    AttractivePersonnel: "Dương Thị Thảo",
    AreaName: "Hà Nội"
  }
]

const tableData = ref([])

onMounted(() => {
  service.initialize(sampleData)
  tableData.value = service.getAll()
})

//add or update candidate
const upsertCandidate = (candidate) => {
  let isUpdate = false;
  let newOrUpdated = null;

  if (candidate.CandidateID != null) {
    newOrUpdated = service.update(candidate.CandidateID, candidate);
    isUpdate = !!newOrUpdated;
  } else {
    newOrUpdated = service.add(candidate);
    isUpdate = false;
  }

  tableData.value = service.getAll();

  closeModal();

  if (toastRef.value && toastRef.value.show) {
    const msg = isUpdate ? 'Cập nhật ứng viên thành công' : 'Thêm ứng viên thành công';
    toastRef.value.show(msg, 'success');
  }
};

// selection change handler from Table
const onSelectionChange = (rows) => {
  selectedRows.value = rows || []
}

// computed helper
const hasSelection = computed(() => selectedRows.value && selectedRows.value.length > 0)

const handleEdit = (row) => {
  selectedCandidate.value = { ...row }
  isModalOpen.value = true
}

//delete
const handleDelete = (row) => {
  if (!row || row.CandidateID == null) return

  const name = row.CandidateName || 'ứng viên này'
  const confirmed = window.confirm(`Bạn có chắc muốn xóa ${name}?`)

  if (!confirmed) return

  const removed = service.remove(row.CandidateID)
  if (!removed) return

  tableData.value = service.getAll()

  if (toastRef.value && toastRef.value.show) {
    toastRef.value.show('Xóa ứng viên thành công', 'success')
  }
}

// --- delete multiple selected rows ---
const handleDeleteSelected = () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    if (toastRef.value && toastRef.value.show) {
      toastRef.value.show('Chưa có bản ghi nào được chọn', 'info')
    } else {
      alert('Chưa có bản ghi nào được chọn')
    }
    return
  }

  const count = selectedRows.value.length
  const confirmed = window.confirm(`Bạn có chắc muốn xóa ${count} bản ghi đã chọn?`)

  if (!confirmed) return

  const idsToRemove = selectedRows.value.map(r => r.CandidateID).filter(id => id != null)
  idsToRemove.forEach(id => service.remove(id))

  tableData.value = service.getAll()
  selectedRows.value = []

  if (toastRef.value && toastRef.value.show) {
    toastRef.value.show(`Đã xóa ${count} bản ghi`, 'success')
  }
}

//Search 
const searchText = ref('')

// computed: lọc dữ liệu dựa theo searchText
const filteredData = computed(() => {
  if (!searchText.value) return tableData.value

  const keyword = searchText.value.toLowerCase()

  return tableData.value.filter(candidate => {
    return (
      candidate.CandidateName?.toLowerCase().includes(keyword) ||
      candidate.Email?.toLowerCase().includes(keyword) ||
      candidate.Mobile?.toLowerCase().includes(keyword) ||
      candidate.JobPositionName?.toLowerCase().includes(keyword) ||
      candidate.RecruitmentName?.toLowerCase().includes(keyword) ||
      candidate.AreaName?.toLowerCase().includes(keyword)
    )
  })
})
</script>

<style scoped>
.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.btn-danger {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
}
.btn-danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  display: none;
}
</style>
