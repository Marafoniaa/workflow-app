export default defineNuxtRouteMiddleware(async (to) => {
  const publicRoutes = ['/', '/login', '/register', '/403']
  const { user, initialized, fetchMe } = useAuth()

  // Всегда проверяем актуальную сессию при первом заходе / refresh или на защищённых роутах
  if (!initialized.value || !publicRoutes.includes(to.path)) {
    await fetchMe()
  }

  if (!publicRoutes.includes(to.path) && !user.value) {
    return navigateTo('/login?expired=1', { replace: true })
  }

  if (to.path.startsWith('/admin') && user.value?.role !== 'Admin') {
    return navigateTo('/403', { replace: true })
  }
})
