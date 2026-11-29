import type { RequestStatus, UserRole } from '../types/workflow'

export const ALLOWED_STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  'Новая': ['Назначена', 'В работе', 'Эскалирована'],
  'Назначена': ['В работе', 'Ожидание', 'Эскалирована'],
  'В работе': ['Ожидание', 'Эскалирована', 'Решена'],
  'Ожидание': ['В работе', 'Эскалирована', 'Решена'],
  'Эскалирована': ['В работе', 'Ожидание', 'Решена'],
  'Решена': ['В работе', 'Закрыта'],
  'Закрыта': []
}

export const STATUSES_REQUIRING_REASON: RequestStatus[] = [
  'Ожидание',
  'Эскалирована',
  'Решена',
  'Закрыта'
]

export function canTransitionStatus(
  from: RequestStatus,
  to: RequestStatus,
  role: UserRole
): { ok: boolean; error?: string } {
  if (from === to) return { ok: true }

  if (role === 'Client') {
    if (from === 'Решена' && (to === 'Закрыта' || to === 'В работе')) {
      return { ok: true }
    }
    return { ok: false, error: 'Клиент может только подтвердить решение или вернуть заявку в работу.' }
  }

  const allowed = ALLOWED_STATUS_TRANSITIONS[from] || []
  if (!allowed.includes(to)) {
    return {
      ok: false,
      error: `Недопустимый переход из статуса «${from}» в «${to}».`
    }
  }

  return { ok: true }
}

export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024 // 10 МБ
export const MAX_ATTACHMENTS_PER_REQUEST = 5
export const ALLOWED_ATTACHMENT_MIME_TYPES = ['image/png', 'image/jpeg', 'application/pdf']

export function validateAttachmentsSelection(
  files: Array<{ name: string; type: string; size: number }>,
  existingCount: number
): { ok: boolean; error?: string } {
  if (files.length === 0) {
    return { ok: false, error: 'Выберите хотя бы один файл.' }
  }

  if (existingCount + files.length > MAX_ATTACHMENTS_PER_REQUEST) {
    return {
      ok: false,
      error: `Можно прикрепить до ${MAX_ATTACHMENTS_PER_REQUEST} файлов. Уберите лишний файл.`
    }
  }

  for (const file of files) {
    if (!ALLOWED_ATTACHMENT_MIME_TYPES.includes(file.type)) {
      return {
        ok: false,
        error: 'Этот формат не поддерживается. Допустимы PNG, JPG и PDF.'
      }
    }
    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      return {
        ok: false,
        error: 'Файл превышает 10 МБ. Выберите файл меньшего размера.'
      }
    }
  }

  return { ok: true }
}
