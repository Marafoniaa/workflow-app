import { dbRequests } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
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

  if (body.commentText && String(body.commentText).trim()) {
    target.comments.push({
      id: `c-${Date.now()}`,
      author: 'Брунгильда Б.',
      role: 'Сотрудник поддержки',
      createdAt: 'Сейчас',
      text: String(body.commentText).trim()
    })
    target.timeline.push({
      id: `t-${Date.now() + 1}`,
      time: 'Сейчас',
      text: 'Брунгильда Б. оставила комментарий'
    })
  }

  return target
})
