import type { SessionUser } from '#shared/types/workflow'

export const useAuthDomain = () => {
  const user = useState<SessionUser | null>('auth-user', () => null)
  const initialized = useState<boolean>('auth-initialized', () => false)

  const fetchMe = async () => {
    try {
      const me = await $fetch<SessionUser | null>('/api/auth/me')
      user.value = me
      return me
    } catch {
      user.value = null
      return null
    } finally {
      initialized.value = true
    }
  }

  const login = async (email: string, password: string) => {
    const loggedIn = await $fetch<SessionUser>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    })
    clearNuxtData()
    user.value = loggedIn
    initialized.value = true
    return loggedIn
  }

  const register = async (payload: {
    name: string
    email: string
    password: string
    companyName?: string
  }) => {
    const created = await $fetch<SessionUser>('/api/auth/register', {
      method: 'POST',
      body: payload
    })
    clearNuxtData()
    user.value = created
    initialized.value = true
    return created
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    initialized.value = false
    clearNuxtData()
    await navigateTo('/login', { replace: true })
  }

  return {
    user,
    initialized,
    fetchMe,
    login,
    register,
    logout
  }
}
