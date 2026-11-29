import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { slaPolicies } from '../../db/schema'
import { requireAuth } from '../../utils/session'

const updateSlaSchema = z.object({
  priority: z.enum(['Критический', 'Высокий', 'Обычный', 'Низкий']),
  responseTime: z.string().trim().min(1, 'Укажите время реакции'),
  resolutionTime: z.string().trim().min(1, 'Укажите время решения'),
  simulateError: z.boolean().optional()
})

export default defineEventHandler(async (event) => {
  await requireAuth(event, ['Admin'])
  const parsed = updateSlaSchema.safeParse(await readBody(event))

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.at(0)?.message || 'Некорректные данные SLA'
    })
  }

  if (parsed.data.simulateError) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Не удалось сохранить SLA. Введённые значения сохранены — повторите попытку.'
    })
  }

  const updated = await db
    .update(slaPolicies)
    .set({
      responseTime: parsed.data.responseTime,
      resolutionTime: parsed.data.resolutionTime
    })
    .where(eq(slaPolicies.priority, parsed.data.priority))
    .returning()

  return updated.at(0)
})
