import { desc, asc, eq, and } from 'drizzle-orm'
import { db } from '../../db'
import { requests } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  const search = String(query.search || '').trim().toLowerCase()
  const status = String(query.status || '')
  const priority = String(query.priority || '')
  const assignee = String(query.assignee || '')
  const sort = query.sort === 'oldest' ? 'oldest' : 'newest'
  const page = Math.max(1, Number(query.page) || 1)
  const pageSize = 12

  const baseWhere =
    user.role === 'Client' && user.customerId
      ? eq(requests.customerId, user.customerId)
      : user.role === 'Client'
        ? eq(requests.authorId, user.id)
        : undefined

  const allRows = await db
    .select()
    .from(requests)
    .where(baseWhere)
    .orderBy(sort === 'oldest' ? asc(requests.id) : desc(requests.id))

  const filtered = allRows.filter((item) => {
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search) ||
      item.number.toLowerCase().includes(search)

    const matchesStatus = !status || status === 'Все' || item.status === status
    const matchesPriority = !priority || priority === 'Все' || item.priority === priority
    const matchesAssignee =
      !assignee ||
      assignee === 'Все' ||
      (assignee === 'unassigned' && !item.assigneeId) ||
      String(item.assigneeId) === assignee

    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee
  })

  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const items = filtered.slice(start, start + pageSize)

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    stats: {
      newCount: allRows.filter((r) => r.status === 'Новая').length,
      inProgressCount: allRows.filter((r) => r.status === 'В работе').length,
      waitingCount: allRows.filter((r) => r.status === 'Ожидание').length,
      resolvedCount: allRows.filter((r) => r.status === 'Решена').length
    }
  }
})
