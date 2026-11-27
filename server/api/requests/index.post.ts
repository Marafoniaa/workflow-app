import { dbRequests } from '../../utils/db'
import type { ApiRequestDTO } from '../../../app/utils/types/api'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const nextNum = 1043 + dbRequests.length - 24

  const created: ApiRequestDTO = {
    id: String(nextNum),
    number: `#${nextNum}`,
    title: body.title || 'Новая заявка',
    description: body.description || 'Описание не добавлено.',
    customerId: body.customerId || 'c1',
    categoryId: body.categoryId || 'cat1',
    assigneeId: null,
    status: 'Новая',
    priority: body.priority || 'Обычный',
    createdAt: 'Только что',
    createdTimestamp: dbRequests.length + 1,
    dueDate: 'Завтра, 18:00',
    comments: [],
    timeline: [{ id: `t-${Date.now()}`, time: 'Сейчас', text: 'Брунгильда Б. создала заявку' }]
  }

  dbRequests.unshift(created)
  return created
})
