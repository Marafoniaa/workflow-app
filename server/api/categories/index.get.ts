import { asc } from 'drizzle-orm'
import { db } from '../../db'
import { categories } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  return await db.select().from(categories).orderBy(asc(categories.id))
})
