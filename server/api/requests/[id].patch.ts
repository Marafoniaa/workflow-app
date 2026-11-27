import { dbRequests, dbUsers } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  await new Promise((resolve) => setTimeout(resolve, 450))

  if (body.simulateError === '409') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict: Заявка была изменена другим сотрудником'
    })
  }
  if (body.simulateError === '500') {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error'
    })
  }

  const target = dbRequests.find((r) => r.id === id)
  if (!target) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  target.timeline = target.timeline ?? []
  target.comments = target.comments ?? []

  if (body.status && target.status !== body.status) {
    target.status = body.status
    target.timeline.push({
      id: `t-${Date.now()}`,
      time: 'Сейчас',
      text: `Статус изменён на «${body.status}»`
    })
  }

  if (body.priority && target.priority !== body.priority) {
    target.priority = body.priority
    target.timeline.push({
      id: `t-${Date.now() + 1}`,
      time: 'Сейчас',
      text: `Приоритет изменён на «${body.priority}»`
    })
  }

  if (body.assigneeId !== undefined && target.assigneeId !== body.assigneeId) {
    target.assigneeId = body.assigneeId || null
    const user = dbUsers.find((u) => u.id === target.assigneeId)
    target.timeline.push({
      id: `t-${Date.now() + 2}`,
      time: 'Сейчас',
      text: user ? `Назначен исполнитель ${user.name}` : 'Исполнитель снят'
    })
  }

  if (body.commentText && String(body.commentText).trim()) {
    target.comments.push({
      id: `c-${Date.now()}`,
      author: 'Брунгильда Брунгильдовна',
      role: 'Оператор',
      createdAt: 'Сейчас',
      text: String(body.commentText).trim()
    })
    target.timeline.push({
      id: `t-${Date.now() + 3}`,
      time: 'Сейчас',
      text: 'Брунгильда Брунгильдовна оставила комментарий'
    })
  }

  return target
})
