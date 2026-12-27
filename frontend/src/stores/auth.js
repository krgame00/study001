// Pinia Store ส่วนกลางสำหรับเก็บสถานะการเข้าสู่ระบบ (Token และข้อมูลผู้ใช้) ให้ทุกหน้าใช้ร่วมกัน
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api'

export const useAuthStore = defineStore('auth', () => {
  // โหลดค่าตั้งต้นจาก localStorage เพื่อไม่ให้หลุดล็อกอินเมื่อกดรีเฟรชหน้าเว็บ
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  // ค่าที่คำนวณอัตโนมัติ: ล็อกอินอยู่หรือไม่ และสิทธิ์ผู้ใช้ปัจจุบันคืออะไร
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role || 'user1')

  // เข้าสู่ระบบ แล้วบันทึก Token และข้อมูลผู้ใช้ทั้งใน State และ localStorage
  async function login(username, password) {
    const res = await api('/login', { method: 'POST', body: { username, password } })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
  }

  // ส่งคำขอสมัครสมาชิกใหม่ไปยัง Backend
  function register(username, password, role = 'user1') {
    return api('/register', { method: 'POST', body: { username, password, role } })
  }

  // ออกจากระบบโดยล้างข้อมูลทั้งใน State และ localStorage
  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isAuthenticated, userRole, login, register, logout }
})
