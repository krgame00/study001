<script setup>
// หน้าจอสมัครสมาชิก (Register) พร้อมเลือกสิทธิ์ผู้ใช้ 3 ระดับ
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// รวมค่าทั้งหมดในฟอร์มไว้ในออบเจกต์เดียวเพื่ออ่านและตรวจสอบง่าย
const form = ref({
  username: '',
  password: '',
  confirm: '',
  role: 'user1'
})
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

// ตรวจสอบข้อมูลในฟอร์มก่อนเรียก API สมัครสมาชิก
async function handleRegister() {
  errorMessage.value = ''
  // กฎที่ 1: ชื่อผู้ใช้ยาวอย่างน้อย 3 ตัวอักษร
  if (form.value.username.trim().length < 3) {
    errorMessage.value = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร'
    return
  }
  // กฎที่ 2: รหัสผ่านยาวอย่างน้อย 4 ตัวอักษร
  if (form.value.password.length < 4) {
    errorMessage.value = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'
    return
  }
  // กฎที่ 3: รหัสผ่านและยืนยันรหัสผ่านต้องตรงกัน
  if (form.value.password !== form.value.confirm) {
    errorMessage.value = 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน'
    return
  }

  try {
    await authStore.register(form.value.username.trim(), form.value.password, form.value.role)
    alert('สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ')
    router.push('/login')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <!-- กล่องฟอร์มสมัครสมาชิกจัดกึ่งกลางหน้าจอ -->
  <div class="auth-box">
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">TaskOps | สมัครสมาชิก</h2>
      <form @submit.prevent="handleRegister">
        <label>ชื่อผู้ใช้</label>
        <input v-model="form.username" class="input" placeholder="อย่างน้อย 3 ตัวอักษร" required />

        <label>รหัสผ่าน</label>
        <input v-model="form.password" class="input" type="password" placeholder="อย่างน้อย 4 ตัวอักษร" required />

        <label>ยืนยันรหัสผ่าน</label>
        <input v-model="form.confirm" class="input" type="password" placeholder="กรอกรหัสผ่านอีกครั้ง" required />

        <!-- เลือกระดับสิทธิ์ผู้ใช้ (ค่าเริ่มต้น user1) -->
        <label>ระดับผู้ใช้งาน (Role)</label>
        <select v-model="form.role" class="input">
          <option value="user1">เจ้าหน้าที่ปฏิบัติการ (User 1)</option>
          <option value="user2">พนักงานทั่วไป (User 2)</option>
          <option value="admin">ผู้ดูแลระบบ (Admin)</option>
        </select>

        <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>
        <button type="submit" class="btn" style="width: 100%">สมัครสมาชิก</button>
      </form>
      <p style="text-align: center; margin-bottom: 0">
        มีบัญชีอยู่แล้ว? <RouterLink to="/login">เข้าสู่ระบบ</RouterLink>
      </p>
    </div>
  </div>
</template>
