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

  const { user, initialized, fetchMe } = useAuth()

  if (!initialized.value || !isPublic) {
    await fetchMe()
  }

  if (!isPublic && !user.value) {
    return navigateTo('/login?expired=1', { replace: true })
  }

  if (to.path.startsWith('/admin') && user.value?.role !== 'Admin') {
    return navigateTo('/403', { replace: true })
  }
})
