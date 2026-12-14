import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const roleHome = (role) => {
  if (role === 'admin') return '/admin'
  if (role === 'user2') return '/staff'
  return '/officer'
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/register', name: 'Register', component: RegisterView },
    { path: '/admin', name: 'Admin', component: DashboardView, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/officer', name: 'Officer', component: DashboardView, meta: { requiresAuth: true, role: 'user1' } },
    { path: '/staff', name: 'Staff', component: DashboardView, meta: { requiresAuth: true, role: 'user2' } },
    { path: '/dashboard', name: 'Dashboard', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/', name: 'Home', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFoundView }
  ]
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  // หากหน้าปลายทางต้องล็อกอิน แต่ผู้ใช้ยังไม่ล็อกอิน ให้ส่งไปหน้า Login
  if (to.meta.requiresAuth && !authStore.isAuthenticated && to.name !== 'Login') {
    return { name: 'Login' }
  }

  // หากล็อกอินอยู่แล้ว ไม่ให้เข้าหน้า Login หรือ Register ซ้ำ
  if ((to.name === 'Login' || to.name === 'Register') && authStore.isAuthenticated) {
    return roleHome(authStore.userRole)
  }

  // ส่งหน้าแรก (/) หรือ /dashboard ไปยังหน้าเฉพาะตามสิทธิ์
  if (authStore.isAuthenticated && (to.path === '/' || to.path === '/dashboard')) {
    return roleHome(authStore.userRole)
  }

  // ป้องกันการเข้าหน้าของสิทธิ์อื่น
  if (to.meta.role && to.meta.role !== authStore.userRole) {
    return roleHome(authStore.userRole)
  }
})

export default router