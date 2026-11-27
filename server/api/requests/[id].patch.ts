import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { requests, users, timeline } from '../../db/schema'
import { requireAuth } from '../../utils/session'
import {
  canTransitionStatus,
  STATUSES_REQUIRING_REASON
} from '#shared/utils/workflowRules'
import type { RequestStatus } from '#shared/types/workflow'

const patchRequestSchema = z.object({
  status: z
    .enum(['Новая', 'Назначена', 'В работе', 'Ожидание', 'Эскалирована', 'Решена', 'Закрыта'])
    .optional(),
  priority: z.enum(['Критический', 'Высокий', 'Обычный', 'Низкий']).optional(),
  assigneeId: z.number().int().positive().nullable().optional(),
  statusReason: z.string().trim().optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID заявки' })
  }

  const parsed = patchRequestSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректные данные обновления' })
  }

  const rows = await db.select().from(requests).where(eq(requests.id, id)).limit(1)
  const current = rows.at(0)
  if (!current) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  const updates: Partial<typeof requests.$inferInsert> = {}
  const eventsToLog: string[] = []

  if (parsed.data.assigneeId !== undefined && parsed.data.assigneeId !== current.assigneeId) {
    if (user.role === 'Client') {
      throw createError({
        statusCode: 403,
        statusMessage: 'Клиент не может назначать исполнителей.'
      })
    }

    if (parsed.data.assigneeId === null) {
      updates.assigneeId = null
      eventsToLog.push(`${user.name} снял(а) исполнителя`)
    } else {
      const assigneeRows = await db
        .select()
        .from(users)
        .where(eq(users.id, parsed.data.assigneeId))
        .limit(1)
      const assignee = assigneeRows.at(0)

      if (!assignee) {
        throw createError({ statusCode: 404, statusMessage: 'Выбранный сотрудник не найден' })
      }
      if (!assignee.isActive) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Нельзя назначить деактивированного сотрудника.'
        })
      }
      if (assignee.role === 'Client') {
        throw createError({
          statusCode: 400,
          statusMessage: 'Нельзя назначить клиента исполнителем заявки.'
        })
      }

      updates.assigneeId = assignee.id
      eventsToLog.push(`${user.name} назначил(а) исполнителя: ${assignee.name}`)

      if (current.status === 'Новая' && !parsed.data.status) {
        updates.status = 'Назначена'
        eventsToLog.push('Статус автоматически изменён на «Назначена»')
      }
    }
  }

  if (parsed.data.priority && parsed.data.priority !== current.priority) {
    if (user.role === 'Client') {
      throw createError({
        statusCode: 403,
        statusMessage: 'Клиент не может менять приоритет заявки.'
      })
    }
    updates.priority = parsed.data.priority
    eventsToLog.push(`${user.name} изменил(а) приоритет на «${parsed.data.priority}»`)
  }

  // 3. Проверка перехода статуса и обязательной причины (макеты 4.07, 4.08)
  if (parsed.data.status && parsed.data.status !== current.status) {
    const transition = canTransitionStatus(
      current.status as RequestStatus,
      parsed.data.status,
      user.role
    )
    if (!transition.ok) {
      throw createError({
        statusCode: 400,
        statusMessage: transition.error || 'Недопустимый переход статуса'
      })
    }

    if (STATUSES_REQUIRING_REASON.includes(parsed.data.status)) {
      const reason = parsed.data.statusReason?.trim()
      if (!reason || reason.length < 3) {
        throw createError({
          statusCode: 400,
          statusMessage: `Для перехода в статус «${parsed.data.status}» необходимо указать причину или решение.`
        })
      }
      updates.statusReason = reason
      eventsToLog.push(
        `${user.name} перевёл(а) заявку в статус «${parsed.data.status}» (${reason})`
      )
    } else {
      eventsToLog.push(`${user.name} перевёл(а) заявку в статус «${parsed.data.status}»`)
    }

    updates.status = parsed.data.status
  }

  if (Object.keys(updates).length > 0) {
    await db.update(requests).set(updates).where(eq(requests.id, id))
  }

  for (const text of eventsToLog) {
    await db.insert(timeline).values({ requestId: id, text })
  }

  return { ok: true }
})
