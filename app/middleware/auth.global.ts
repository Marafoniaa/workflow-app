export default defineNuxtRouteMiddleware(async (to) => {
  const publicRoutes = ['/', '/login', '/register', '/403']
  const { user, fetchMe } = useAuth()

  if (!user.value) {
    await fetchMe()
  }

  if (!publicRoutes.includes(to.path) && !user.value) {
    return navigateTo('/login?expired=1')
  }

  if (to.path.startsWith('/admin') && user.value?.role !== 'Admin') {
    return navigateTo('/403')
  }
})
