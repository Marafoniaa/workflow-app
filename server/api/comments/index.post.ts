import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { comments, requests, timeline } from '../../db/schema'
import { requireAuth } from '../../utils/session'

const createCommentSchema = z.object({
  requestId: z.number().int().positive(),
  text: z.string().trim().min(1, 'Комментарий не может быть пустым')
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const parsed = createCommentSchema.safeParse(await readBody(event))

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.at(0)?.message || 'Ошибка валидации комментария'
    })
  }

  const reqRows = await db
    .select()
    .from(requests)
    .where(eq(requests.id, parsed.data.requestId))
    .limit(1)
  const req = reqRows.at(0)

  if (!req) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  if (user.role === 'Client') {
    const isOwn =
      (user.customerId && req.customerId === user.customerId) || req.authorId === user.id
    if (!isOwn) {
      throw createError({ statusCode: 403, statusMessage: 'Нет доступа к заявке' })
    }
  }

  await db.insert(comments).values({
    requestId: req.id,
    authorId: user.id,
    text: parsed.data.text
  })

  await db.insert(timeline).values({
    requestId: req.id,
    text: `${user.name} добавил(а) комментарий`
  })

  return { ok: true }
})
