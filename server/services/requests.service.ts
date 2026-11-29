import { eq } from 'drizzle-orm'
import { db } from '../db'
import { requests, users, timeline, notifications } from '../db/schema'
import {
  canTransitionStatus,
  STATUSES_REQUIRING_REASON
} from '#shared/utils/workflowRules'
import type {
  RequestStatus,
  RequestPriority,
  SessionUser
} from '#shared/types/workflow'

export interface UpdateRequestInput {
  status?: RequestStatus
  priority?: RequestPriority
  assigneeId?: number | null
  statusReason?: string
}

export async function updateRequestById(
  id: number,
  input: UpdateRequestInput,
  actor: SessionUser
) {
  const rows = await db.select().from(requests).where(eq(requests.id, id)).limit(1)
  const current = rows.at(0)
  if (!current) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  const updates: Partial<typeof requests.$inferInsert> = {}
  const eventsToLog: string[] = []

  if (input.assigneeId !== undefined && input.assigneeId !== current.assigneeId) {
    if (actor.role === 'Client') {
      throw createError({
        statusCode: 403,
        statusMessage: 'Клиент не может назначать исполнителей.'
      })
    }

    if (input.assigneeId === null) {
      updates.assigneeId = null
      eventsToLog.push(`${actor.name} снял(а) исполнителя`)
    } else {
      const assigneeRows = await db
        .select()
        .from(users)
        .where(eq(users.id, input.assigneeId))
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
      eventsToLog.push(`${actor.name} назначил(а) исполнителя: ${assignee.name}`)

      if (current.status === 'Новая' && !input.status) {
        updates.status = 'Назначена'
        eventsToLog.push('Статус автоматически изменён на «Назначена»')
      }
    }
  }

  if (input.priority && input.priority !== current.priority) {
    if (actor.role === 'Client') {
      throw createError({
        statusCode: 403,
        statusMessage: 'Клиент не может менять приоритет заявки.'
      })
    }
    updates.priority = input.priority
    eventsToLog.push(`${actor.name} изменил(а) приоритет на «${input.priority}»`)
  }

  if (input.status && input.status !== current.status) {
    const transition = canTransitionStatus(
      current.status as RequestStatus,
      input.status,
      actor.role
    )
    if (!transition.ok) {
      throw createError({
        statusCode: 400,
        statusMessage: transition.error || 'Недопустимый переход статуса'
      })
    }

    if (STATUSES_REQUIRING_REASON.includes(input.status)) {
      const reason = input.statusReason?.trim()
      if (!reason || reason.length < 3) {
        throw createError({
          statusCode: 400,
          statusMessage: `Для перехода в статус «${input.status}» необходимо указать причину или решение.`
        })
      }
      updates.statusReason = reason
      eventsToLog.push(
        `${actor.name} перевёл(а) заявку в статус «${input.status}» (${reason})`
      )
    } else {
      eventsToLog.push(`${actor.name} перевёл(а) заявку в статус «${input.status}»`)
    }

    updates.status = input.status
  }

  if (Object.keys(updates).length > 0) {
    await db.update(requests).set(updates).where(eq(requests.id, id))
  }

  for (const text of eventsToLog) {
    await db.insert(timeline).values({ requestId: id, text })
  }

  if (input.assigneeId) {
    await db.insert(notifications).values({
      userId: input.assigneeId,
      requestId: id,
      title: `Назначена заявка ${current.number}`,
      description: `${actor.name} назначил(а) вас исполнителем по заявке «${current.title}»`
    })
  }

  if (input.status === 'Эскалирована') {
    await db.insert(notifications).values({
      userId: actor.id,
      requestId: id,
      title: 'Заявка эскалирована',
      description: `${current.number} · ${input.statusReason || current.title}`
    })
  }

  return { ok: true }
}
