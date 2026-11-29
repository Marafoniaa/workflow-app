import type { SessionUser } from '#shared/types/workflow'

export default defineNuxtRouteMiddleware(async (to) => {
  const isPublic =
    to.path === '/' ||
    to.path === '/login' ||
    to.path === '/register' ||
    to.path === '/403' ||
    to.path === '/faq' ||
    to.path === '/help' ||
    to.path === '/articles' ||
    to.path.startsWith('/articles/')

  if (isPublic) return

  const { user } = useAuth()
  const requestFetch = useRequestFetch()

  if (!user.value) {
    try {
      user.value = await requestFetch<SessionUser | null>('/api/auth/me')
    } catch {
      user.value = null
    }
  }

  if (!user.value) {
    return navigateTo('/login?expired=1', { replace: true })
  }

  if (to.path.startsWith('/admin') && user.value.role !== 'Admin') {
    return navigateTo('/403', { replace: true })
  }
})
