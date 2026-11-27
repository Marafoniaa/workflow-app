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
