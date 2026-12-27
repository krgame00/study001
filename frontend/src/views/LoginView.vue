<script setup>
// หน้าจอเข้าสู่ระบบ (Login)
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// ตัวแปรผูกกับช่องกรอกชื่อผู้ใช้ รหัสผ่าน และข้อความแจ้งเตือนข้อผิดพลาด
const username = ref('')
const password = ref('')
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

// จัดการเมื่อผู้ใช้กดปุ่มเข้าสู่ระบบ
async function handleLogin() {
  errorMessage.value = ''
  // ตรวจสอบข้อมูลเบื้องต้นที่ฝั่ง Frontend ก่อนส่งคำขอไปยัง Backend
  if (!username.value.trim() || !password.value) {
    errorMessage.value = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'
    return
  }

  try {
    // เรียก API ล็อกอินผ่าน Pinia Store แล้วส่งไป '/' เพื่อให้ Router แยกตามสิทธิ์ให้อัตโนมัติ
    await authStore.login(username.value.trim(), password.value)
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <!-- กล่องฟอร์มเข้าสู่ระบบจัดกึ่งกลางหน้าจอ -->
  <div class="auth-box">
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">TaskOps | เข้าสู่ระบบ</h2>
      <!-- .prevent ป้องกันเบราว์เซอร์รีเฟรชหน้าเว็บตอนกด Submit -->
      <form @submit.prevent="handleLogin">
        <label>ชื่อผู้ใช้</label>
        <input id="username" v-model="username" class="input" placeholder="กรอกชื่อผู้ใช้" />

        <label>รหัสผ่าน</label>
        <input id="password" v-model="password" class="input" type="password" placeholder="กรอกรหัสผ่าน" />

        <!-- แสดงกล่องแจ้งเตือนเฉพาะเมื่อมีข้อความผิดพลาด -->
        <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>
        <button type="submit" class="btn" style="width: 100%">เข้าสู่ระบบ (Login)</button>
      </form>
      <p style="text-align: center; margin-bottom: 0">
        ยังไม่มีบัญชี? <RouterLink to="/register">สมัครสมาชิกที่นี่</RouterLink>
      </p>
    </div>
  </div>
</template>
