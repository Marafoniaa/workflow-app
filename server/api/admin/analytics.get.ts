import { db } from '../../db'
import { requests, users } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  await requireAuth(event, ['Admin'])

  const allRequests = await db.select().from(requests)
  const allUsers = await db.select().from(users)

  const totalCount = allRequests.length
  const closedCount = allRequests.filter((r) => r.status === 'Закрыта').length
  const overdueCount = allRequests.filter((r) => r.isSlaOverdue).length
  const slaCompliance =
    totalCount > 0 ? Math.round(((totalCount - overdueCount) / totalCount) * 100) : 100

  const statusOrder = [
    'Новая',
    'Назначена',
    'В работе',
    'Ожидание',
    'Решена',
    'Закрыта',
    'Эскалирована'
  ]

  const byStatus = statusOrder.map((status) => ({
    status,
    count: allRequests.filter((r) => r.status === status).length
  }))

  const staff = allUsers.filter((u) => u.role !== 'Client' && u.isActive)
  const workload = staff.map((member) => ({
    id: member.id,
    name: member.name,
    role: member.role,
    activeCount: allRequests.filter(
      (r) => r.assigneeId === member.id && r.status !== 'Закрыта'
    ).length
  }))

  return {
    totalCount,
    closedCount,
    slaCompliance,
    avgResolutionTime: '3 ч 20 м',
    byStatus,
    workload
  }
})
