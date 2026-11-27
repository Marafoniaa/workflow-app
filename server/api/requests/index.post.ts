import { z } from 'zod'
import { desc } from 'drizzle-orm'
import { db } from '../../db'
import { requests, timeline } from '../../db/schema'
import { requireAuth } from '../../utils/session'

const createRequestSchema = z.object({
  title: z.string().trim().min(3, 'Тема должна содержать минимум 3 символа'),
  description: z.string().trim().min(3, 'Опишите проблему подробнее'),
  customerId: z.number().int().positive().optional(),
  categoryId: z.number().int().positive().optional(),
  priority: z.enum(['Критический', 'Высокий', 'Обычный', 'Низкий']).default('Обычный')
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const parsed = createRequestSchema.safeParse(await readBody(event))

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.at(0)?.message || 'Ошибка заполнения полей'
    })
  }

  const lastRow = await db.select({ id: requests.id }).from(requests).orderBy(desc(requests.id)).limit(1)
  const nextNumber = 1043 + (lastRow.at(0)?.id ?? 0)

  const resolvedCustomerId =
    user.role === 'Client' ? user.customerId : (parsed.data.customerId ?? 1)

  const inserted = await db
    .insert(requests)
    .values({
      number: `#${nextNumber}`,
      title: parsed.data.title,
      description: parsed.data.description,
      status: 'Новая',
      priority: parsed.data.priority,
      customerId: resolvedCustomerId,
      categoryId: parsed.data.categoryId ?? 1,
      authorId: user.id,
      assigneeId: null,
      dueDate: 'Завтра, 18:00'
    })
    .returning()

  const created = inserted.at(0)!

  await db.insert(timeline).values({
    requestId: created.id,
    text: `${user.name} создал(а) заявку`
  })

  return created
})
