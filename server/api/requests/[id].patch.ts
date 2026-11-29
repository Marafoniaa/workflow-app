import { z } from 'zod'
import { requireAuth } from '../../utils/session'
import { updateRequestById } from '../../services/requests.service'

const patchRequestSchema = z.object({
  status: z
    .enum(['Новая', 'Назначена', 'В работе', 'Ожидание', 'Эскалирована', 'Решена', 'Закрыта'])
    .optional(),
  priority: z.enum(['Критический', 'Высокий', 'Обычный', 'Низкий']).optional(),
  assigneeId: z.number().int().positive().nullable().optional(),
  statusReason: z.string().trim().optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID заявки' })
  }

  const parsed = patchRequestSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректные данные обновления' })
  }

  return await updateRequestById(id, parsed.data, user)
})
