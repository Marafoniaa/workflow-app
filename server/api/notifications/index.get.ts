import { desc } from 'drizzle-orm'
import { db } from '../../db'
import { notifications } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  return await db.select().from(notifications).orderBy(desc(notifications.id))
})
