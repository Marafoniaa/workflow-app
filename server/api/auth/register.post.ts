import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { users, customers } from '../../db/schema'
import { hashPassword } from '../../db/seed'
import { setSessionCookie } from '../../utils/session'

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Введите имя (минимум 2 символа)'),
  email: z.string().trim().email('Введите корректный email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  companyName: z.string().trim().optional()
})

export default defineEventHandler(async (event) => {
  const rawBody = await readBody(event)
  const parsed = registerSchema.safeParse(rawBody)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.at(0)?.message || 'Ошибка валидации данных'
    })
  }

  const { name, email, password, companyName } = parsed.data

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (existing.at(0)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Пользователь с таким email уже зарегистрирован'
    })
  }

  let customerId: number | null = null
  if (companyName) {
    const existingCust = await db
      .select()
      .from(customers)
      .where(eq(customers.name, companyName))
      .limit(1)

    if (existingCust.at(0)) {
      customerId = existingCust.at(0)!.id
    } else {
      const insertedCust = await db
        .insert(customers)
        .values({ name: companyName })
        .returning()
      customerId = insertedCust.at(0)?.id ?? null
    }
  } else {
    const firstCust = await db.select().from(customers).limit(1)
    customerId = firstCust.at(0)?.id ?? null
  }

  const inserted = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'Client',
      isActive: true,
      customerId
    })
    .returning()

  const newUser = inserted.at(0)!
  setSessionCookie(event, newUser.id)

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    isActive: newUser.isActive,
    customerId: newUser.customerId
  }
})
