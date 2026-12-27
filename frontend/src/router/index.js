// ตัวกำหนดเส้นทางหน้าเว็บ (Vue Router) และด่านตรวจสิทธิ์ก่อนเปลี่ยนหน้า (Navigation Guard)
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

// แปลงระดับสิทธิ์ผู้ใช้เป็นเส้นทางหน้าหลักของสิทธิ์นั้น
function homeByRole(role) {
  if (role === 'admin') return '/admin'
  if (role === 'user2') return '/staff'
  return '/officer'
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/register', name: 'Register', component: RegisterView },
    // แยกเส้นทาง 3 ระดับสิทธิ์ โดยระบุ meta.role ให้ Navigation Guard ตรวจสอบ
    { path: '/admin', component: DashboardView, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/officer', component: DashboardView, meta: { requiresAuth: true, role: 'user1' } },
    { path: '/staff', component: DashboardView, meta: { requiresAuth: true, role: 'user2' } },
    // ต้องมีเส้นทาง '/' ชัดเจนก่อน catch-all เพื่อป้องกัน infinite redirect (จอขาว)
    { path: '/', component: DashboardView, meta: { requiresAuth: true } },
    // เส้นทางที่ไม่ตรงกับหน้าใดเลย ให้ส่งกลับหน้าแรก '/'
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

// ทำงานก่อนเข้าสู่ทุกหน้า เพื่อตรวจสอบการล็อกอินและสิทธิ์การเข้าถึง URL
router.beforeEach((to) => {
  const auth = useAuthStore()

  // เปิดหน้าแรก '/': ถ้าล็อกอินแล้วส่งไปหน้าตามสิทธิ์ ถ้ายังไม่ล็อกอินส่งไป /login
  if (to.path === '/') {
    return auth.isAuthenticated ? homeByRole(auth.userRole) : '/login'
  }
  // หน้าที่ต้องล็อกอิน แต่ยังไม่มี Token ให้ส่งกลับหน้า /login
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }
  // ถ้าล็อกอินอยู่แล้ว ไม่ให้เปิดหน้า /login หรือ /register ซ้ำ
  if ((to.name === 'Login' || to.name === 'Register') && auth.isAuthenticated) {
    return homeByRole(auth.userRole)
  }
  // ถ้าผู้ใช้พยายามเข้า URL ของสิทธิ์อื่น ให้ดีดกลับไปยังหน้าประจำสิทธิ์ของตนเอง
  if (to.meta.role && to.meta.role !== auth.userRole) {
    return homeByRole(auth.userRole)
  }
})

export default router
