<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const username = ref('')
const password = ref('')
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

async function handleLogin() {
  errorMessage.value = ''
  if (!username.value.trim() || !password.value) {
    errorMessage.value = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'
    return
  }

  try {
    await authStore.login(username.value.trim(), password.value)
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <div class="auth-box">
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">TaskOps | เข้าสู่ระบบ</h2>
      <form @submit.prevent="handleLogin">
        <label>ชื่อผู้ใช้</label>
        <input id="username" v-model="username" class="input" placeholder="กรอกชื่อผู้ใช้" />

        <label>รหัสผ่าน</label>
        <input id="password" v-model="password" class="input" type="password" placeholder="กรอกรหัสผ่าน" />

        <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>
        <button type="submit" class="btn" style="width: 100%">เข้าสู่ระบบ (Login)</button>
      </form>
      <p style="text-align: center; margin-bottom: 0">
        ยังไม่มีบัญชี? <RouterLink to="/register">สมัครสมาชิกที่นี่</RouterLink>
      </p>
    </div>
  </div>
</template>
