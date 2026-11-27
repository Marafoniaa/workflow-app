import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { users } from '../../db/schema'
import { requireAuth } from '../../utils/session'

const updateUserSchema = z.object({
  role: z.enum(['Client', 'Operator', 'Agent', 'Admin']).optional(),
  isActive: z.boolean().optional()
})

export default defineEventHandler(async (event) => {
  const admin = await requireAuth(event, ['Admin'])
  const targetId = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID пользователя' })
  }

  const parsed = updateUserSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректные данные' })
  }

  // Защита от случайного отключения самого себя
  if (targetId === admin.id && parsed.data.isActive === false) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Нельзя деактивировать собственную учётную запись администратора.'
    })
  }

  const updated = await db
    .update(users)
    .set({
      ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
      ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {})
    })
    .where(eq(users.id, targetId))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
      customerId: users.customerId
    })

  const user = updated.at(0)
  if (!user) {
    throw createError({ statusCode: 404, statusMessage: 'Пользователь не найден' })
  }

  return user
})
