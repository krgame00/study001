import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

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
    { path: '/admin', component: DashboardView, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/officer', component: DashboardView, meta: { requiresAuth: true, role: 'user1' } },
    { path: '/staff', component: DashboardView, meta: { requiresAuth: true, role: 'user2' } },
    { path: '/', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.path === '/') {
    return auth.isAuthenticated ? homeByRole(auth.userRole) : '/login'
  }
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }
  if ((to.name === 'Login' || to.name === 'Register') && auth.isAuthenticated) {
    return homeByRole(auth.userRole)
  }
  if (to.meta.role && to.meta.role !== auth.userRole) {
    return homeByRole(auth.userRole)
  }
})

export default router
