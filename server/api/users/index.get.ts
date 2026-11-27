import { asc } from 'drizzle-orm'
import { db } from '../../db'
import { users } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const list = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
      customerId: users.customerId
    })
    .from(users)
    .orderBy(asc(users.id))

  return list
})
