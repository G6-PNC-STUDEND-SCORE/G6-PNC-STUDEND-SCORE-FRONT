import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  const isLoginRoute = to.name === 'login' || to.name === 'forgot-password' || to.name === 'reset-password'

  if (!authStore.isAuthenticated) {
    return isLoginRoute ? true : '/login'
  }

  if (!authStore.user) {
    await authStore.ensureReady()
  }

  // A stored token can be expired or invalid. init() clears it; allow the
  // current public auth page through instead of redirecting recursively.
  if (!authStore.isAuthenticated) {
    return isLoginRoute ? true : '/login'
  }

  if (isLoginRoute) {
    return authStore.defaultLandingPath
  }

  const allowedRoles = to.meta.roles
  const userRole = authStore.user?.role as 'admin' | 'teacher' | 'student' | undefined
  if (allowedRoles && !(userRole && allowedRoles.includes(userRole))) {
    const landingPath = authStore.defaultLandingPath
    return to.path === landingPath ? '/profile' : landingPath
  }

  return true
})

export default router
