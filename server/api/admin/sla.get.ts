import { asc } from 'drizzle-orm'
import { db } from '../../db'
import { slaPolicies } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  await requireAuth(event, ['Admin'])
  return await db.select().from(slaPolicies).orderBy(asc(slaPolicies.id))
})
