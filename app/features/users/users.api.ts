import type { ApiUser } from '~/utils/types/api'
import type { UserRole } from '#shared/types/workflow'

export const useUsersDomain = () => {
  const { data: users, refresh: refreshUsers } = useFetch<ApiUser[]>('/api/users', {
    key: 'domain-users',
    default: () => []
  })

  const getUserName = (userId: number | null): string => {
    if (!userId) return 'Не назначен'
    return users.value.find((u) => u.id === userId)?.name ?? 'Не назначен'
  }

  const staffUsers = computed(() => users.value.filter((u) => u.role !== 'Client'))

  const updateUserAccess = async (
    userId: number,
    patch: { role?: UserRole; isActive?: boolean }
  ) => {
    const res = await $fetch<ApiUser>(`/api/users/${userId}`, {
      method: 'PATCH',
      body: patch
    })
    await refreshUsers()
    return res
  }

  return {
    users,
    staffUsers,
    getUserName,
    refreshUsers,
    updateUserAccess
  }
}
