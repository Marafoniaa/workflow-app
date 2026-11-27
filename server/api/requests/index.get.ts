import { dbRequests } from '../../utils/db'
import type { RequestsListResponse } from '../../../app/utils/types/api'

export default defineEventHandler(async (event): Promise<RequestsListResponse> => {
  const query = getQuery(event)

  await new Promise((resolve) => setTimeout(resolve, 350))

  if (query.simulateError === '429') {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests'
    })
  }
  if (query.simulateError === '500') {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error'
    })
  }

  const search = String(query.search || '').trim().toLowerCase()
  const status = String(query.status || '')
  const priority = String(query.priority || '')
  const assignee = String(query.assignee || '')
  const sort = query.sort === 'oldest' ? 'oldest' : 'newest'
  const page = Math.max(1, Number(query.page) || 1)
  const pageSize = 12

  const filtered = dbRequests.filter((item) => {
    const titleStr = (item.title || '').toLowerCase()
    const numStr = item.number.toLowerCase()
    const matchesSearch = !search || titleStr.includes(search) || numStr.includes(search)
    const matchesStatus = !status || status === 'Все' || item.status === status
    const matchesPriority = !priority || priority === 'Все' || item.priority === priority
    const matchesAssignee =
      !assignee ||
      assignee === 'Все' ||
      (assignee === 'unassigned' && !item.assigneeId) ||
      item.assigneeId === assignee

    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee
  })

  const sorted = [...filtered].sort((a, b) => {
    return sort === 'oldest'
      ? a.createdTimestamp - b.createdTimestamp
      : b.createdTimestamp - a.createdTimestamp
  })

  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const items = sorted.slice(start, start + pageSize)

  const hasIncompleteData = items.some((i) => !i.title || !i.customerId)

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    hasIncompleteData,
    stats: {
      newCount: dbRequests.filter((r) => r.status === 'Новая').length,
      inProgressCount: dbRequests.filter((r) => r.status === 'В работе').length,
      waitingCount: dbRequests.filter((r) => r.status === 'Ожидание').length,
      resolvedCount: dbRequests.filter((r) => r.status === 'Решена').length
    }
  }
})
