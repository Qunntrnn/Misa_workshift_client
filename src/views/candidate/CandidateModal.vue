<template>
  <div id="addModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <h2>{{ modalTitle }}</h2>

        <span class="close" @click="$emit('close')">&times;</span>
      </div>

      <form @submit.prevent="saveCandidate">
        <div class="form-content">
          <TextInput label="Họ và tên *" name="fullName" required v-model="form.fullName" />

          <FormRow>
            <DateInput label="Ngày sinh" v-model="form.birthDate" />
            <SelectInput label="Giới tính" placeholder="Chọn giới tính" :options="['Nam', 'Nữ', 'Khác']" v-model="form.gender" />
          </FormRow>

          <SelectInput label="Khu vực" placeholder="Chọn khu vực" :options="['Hà Nội','Hồ Chí Minh','Đà Nẵng','Cần Thơ','Khác']" v-model="form.area" />

          <FormRow>
            <TextInput label="Số điện thoại" name="phone" v-model="form.phone" />
            <TextInput label="Email" type="email" v-model="form.email" />
          </FormRow>

          <TextInput label="Địa chỉ" name="address" v-model="form.address" />

          <SelectInput label="Vị trí" placeholder="Chọn vị trí" :options="['Nhân viên','Kinh doanh','QC/Tester']" v-model="form.position" />

          <FormRow>
            <DateInput label="Ngày ứng tuyển *" v-model="form.applyDate" >
              <template>
                <span class="required-note">* Bắt buộc</span>
              </template>
            </DateInput>
            <SelectInput label="Nguồn ứng viên" placeholder="Chọn nguồn" :options="['Mạng xã hội','Giới thiệu','Khác']" v-model="form.candidateSrc" />
          </FormRow>

          <FormRow>
            <SelectInput label="Nhân sự khai thác" placeholder="Chọn nhân sự" :options="['Nguyễn Văn A','Trần Thị B','Lê Văn C']" v-model="form.hr" />
            <SelectInput label="Cộng tác viên" placeholder="Chọn cộng tác viên" :options="['Nguyễn Văn D','Trần Thị E','Lê Văn F']" v-model="form.colaborator" />
          </FormRow>

          <TextInput label="Nơi làm việc gần đây" v-model="form.lastWorkplace" />

          <label>Thời gian</label>
          <FormRow>
            <DateInput v-model="form.startDate" />
            <DateInput v-model="form.endDate" />
          </FormRow>

          <TextInput label="Vị trí công việc" v-model="form.workPosition" />
          <TextInput label="Mô tả công việc" v-model="form.description" />
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-cancel" @click="$emit('close')">Đóng</button>
          <button type="submit">Lưu</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import TextInput from '../../components/Input/TextInput.vue'
import SelectInput from '../../components/Input/SelectInput.vue'
import DateInput from '../../components/Input/DateInput.vue'
import FormRow from '../../components/Input/FormRow.vue'
import { reactive, watch, computed } from 'vue'

const props = defineProps({
  candidate: Object
})

const modalTitle = computed(() => 
  props.candidate ? 'Chỉnh sửa thông tin ứng viên' : 'Thêm mới ứng viên'
)
const emit = defineEmits(['close', 'save'])
const form = reactive({
  fullName: '',
  birthDate: '',
  gender: '',
  area: '',
  phone: '',  
  email: '',
  address: '',
  position: '',
  applyDate: '',
  candidateSrc: '',
  hr: '',
  colaborator: '',
  lastWorkplace: '',
  startDate: '',
  endDate: '',
  workPosition: '',
  description: ''
})

function resetForm() {
  form.fullName = ''
  form.birthDate = ''
  form.gender = ''
  form.area = ''
  form.phone = ''
  form.email = ''
  form.address = ''
  form.position = ''
  form.applyDate = ''
  form.candidateSrc = ''
  form.hr = ''
  form.colaborator = ''
  form.lastWorkplace = ''
  form.startDate = ''
  form.endDate = ''
  form.workPosition = ''
  form.description = ''
}


watch(() => props.candidate, (c) => {
  if (c) {
    form.fullName = c.CandidateName ?? ''
    form.birthDate = c.BirthDate ?? ''
    form.gender = c.Gender ?? ''
    form.area = c.AreaName ?? ''
    form.phone = c.Mobile ?? ''
    form.email = c.Email ?? ''
    form.address = c.Address ?? ''
    form.position = c.JobPositionName ?? ''
    form.applyDate = c.ApplyDate ?? ''
    form.candidateSrc = c.CandidateSrc ?? ''
    form.hr = c.AttractivePersonnel ?? ''
    form.colaborator = c.Colaborator ?? ''
    form.lastWorkplace = c.LastWorkplace ?? ''
    form.startDate = c.StartDate ?? ''
    form.endDate = c.EndDate ?? ''
    form.workPosition = c.WorkPosition ?? ''
    form.description = c.Description ?? ''
  } else {
    resetForm()
  }
}, { immediate: true })

function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

function isValidPhone(phone) {
  const regex = /^(0|\+84)[0-9]{9}$/ // Ví dụ: 098xxxxxxx hoặc +8498xxxxxxx
  return regex.test(phone)
}

function saveCandidate() {
  const errors = []

  if (!form.fullName.trim()) errors.push('Họ và tên là bắt buộc.')
  if (!form.applyDate) errors.push('Ngày ứng tuyển là bắt buộc.')

  if (form.email && !isValidEmail(form.email)) {
    errors.push('Email không hợp lệ.')
  }

  if (form.phone && !isValidPhone(form.phone)) {
    errors.push('Số điện thoại không hợp lệ.')
  }

  if (errors.length > 0) {
    alert(errors.join('\n'))
    return
  }

  const id = props.candidate?.CandidateID ?? null

  const newCandidate = {
      ...(id !== null && { CandidateID: id }), 
    CandidateName: form.fullName,
    Email: form.email,
    Mobile: form.phone,
    JobPositionName: form.position || 'Chưa xác định',
    RecruitmentName: props.candidate?.RecruitmentName ?? 'Chiến dịch mới',
    OfferStatus: props.candidate?.OfferStatus ?? 1,
    ApplyDate: form.applyDate,
    AreaName: form.area,
    AttractivePersonnel: form.hr || 'Không xác định',
  }

  emit('save', newCandidate)
  emit('close')
}

</script>
