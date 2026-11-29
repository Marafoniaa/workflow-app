import { z } from 'zod'
import { eq, count } from 'drizzle-orm'
import { db } from '../../db'
import { attachments, requests, timeline } from '../../db/schema'
import { requireAuth } from '../../utils/session'
import { validateAttachmentsSelection } from '#shared/utils/workflowRules'

const uploadAttachmentSchema = z.object({
  requestId: z.number().int().positive(),
  files: z.array(
    z.object({
      name: z.string().min(1),
      type: z.string().min(1),
      size: z.number().nonnegative()
    })
  )
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const parsed = uploadAttachmentSchema.safeParse(await readBody(event))

  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректные данные файла' })
  }

  const reqRows = await db
    .select()
    .from(requests)
    .where(eq(requests.id, parsed.data.requestId))
    .limit(1)
  if (!reqRows.at(0)) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  const countRows = await db
    .select({ value: count() })
    .from(attachments)
    .where(eq(attachments.requestId, parsed.data.requestId))
  const existingCount = countRows.at(0)?.value ?? 0

  const validation = validateAttachmentsSelection(parsed.data.files, existingCount)
  if (!validation.ok) {
    throw createError({
      statusCode: 400,
      statusMessage: validation.error || 'Ошибка загрузки файла'
    })
  }

  const inserted = await db
    .insert(attachments)
    .values(
      parsed.data.files.map((f) => ({
        requestId: parsed.data.requestId,
        fileName: f.name,
        mimeType: f.type,
        sizeBytes: f.size
      }))
    )
    .returning()

  await db.insert(timeline).values({
    requestId: parsed.data.requestId,
    text: `${user.name} прикрепил(а) файл(ы): ${parsed.data.files.map((f) => f.name).join(', ')}`
  })

  return inserted
})
