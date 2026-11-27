import { asc } from 'drizzle-orm'
import { db } from '../../db'
import { customers } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  return await db.select().from(customers).orderBy(asc(customers.id))
})
