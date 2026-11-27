import type { SessionUser } from '#shared/types/workflow'

export const useAuth = () => {
  const user = useState<SessionUser | null>('auth-user', () => null)
  const sessionExpired = useState<boolean>('auth-expired', () => false)

  const fetchMe = async () => {
    try {
      const me = await $fetch<SessionUser | null>('/api/auth/me')
      user.value = me
      return me
    } catch {
      user.value = null
      return null
    }
  }

  const login = async (email: string, password: string) => {
    const loggedIn = await $fetch<SessionUser>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    })
    user.value = loggedIn
    sessionExpired.value = false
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
    user.value = created
    sessionExpired.value = false
    return created
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  return {
    user,
    sessionExpired,
    fetchMe,
    login,
    register,
    logout
  }
}
