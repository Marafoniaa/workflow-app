import { eq, asc } from 'drizzle-orm'
import { db } from '../../db'
import { requests, comments, timeline, users, attachments } from '../../db/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID заявки' })
  }

  const rows = await db.select().from(requests).where(eq(requests.id, id)).limit(1)
  const req = rows.at(0)

  if (!req) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  if (user.role === 'Client') {
    const isOwn =
      (user.customerId && req.customerId === user.customerId) || req.authorId === user.id
    if (!isOwn) {
      throw createError({
        statusCode: 403,
        statusMessage: 'У вас нет доступа к этой заявке.'
      })
    }
  }

  const reqComments = await db
    .select({
      id: comments.id,
      text: comments.text,
      createdAt: comments.createdAt,
      authorName: users.name,
      authorRole: users.role
    })
    .from(comments)
    .leftJoin(users, eq(comments.authorId, users.id))
    .where(eq(comments.requestId, id))
    .orderBy(asc(comments.id))

  const reqTimeline = await db
    .select()
    .from(timeline)
    .where(eq(timeline.requestId, id))
    .orderBy(asc(timeline.id))

  const reqAttachments = await db
    .select()
    .from(attachments)
    .where(eq(attachments.requestId, id))
    .orderBy(asc(attachments.id))

  return {
    ...req,
    attachments: reqAttachments,
    comments: reqComments.map((c) => ({
      id: String(c.id),
      author: c.authorName || 'Пользователь',
      role: c.authorRole || 'Client',
      createdAt: new Date(c.createdAt).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      text: c.text
    })),
    timeline: reqTimeline.map((t) => ({
      id: String(t.id),
      time: new Date(t.createdAt).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      text: t.text
    }))
  }
})
