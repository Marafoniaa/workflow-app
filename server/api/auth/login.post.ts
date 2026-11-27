import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { users } from '../../db/schema'
import { hashPassword } from '../../db/seed'
import { setSessionCookie } from '../../utils/session'

const loginSchema = z.object({
  email: z.string().trim().email('Введите корректный email'),
  password: z.string().min(1, 'Введите пароль')
})

export default defineEventHandler(async (event) => {
  const rawBody = await readBody(event)
  const parsed = loginSchema.safeParse(rawBody)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.at(0)?.message || 'Некорректные данные входа'
    })
  }

  const { email, password } = parsed.data
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1)
  const user = rows.at(0)

  if (!user || user.passwordHash !== hashPassword(password)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Неверный email или пароль'
    })
  }

  if (!user.isActive) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Ваша учётная запись деактивирована администратором.'
    })
  }

  setSessionCookie(event, user.id)

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    customerId: user.customerId
  }
})
