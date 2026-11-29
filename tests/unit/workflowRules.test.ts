import { describe, it, expect } from 'vitest'
import {
  canTransitionStatus,
  STATUSES_REQUIRING_REASON
} from '../../shared/utils/workflowRules'
import { mapApiErrorMessage } from '../../app/composables/useRequests'

describe('Бизнес-правила переходов статусов (Unit + Regression)', () => {
  it('разрешает оператору перевести новую заявку в статус «Назначена» или «В работе»', () => {
    expect(canTransitionStatus('Новая', 'Назначена', 'Operator')).toEqual({ ok: true })
    expect(canTransitionStatus('Новая', 'В работе', 'Operator')).toEqual({ ok: true })
  })

  it('запрещает перепрыгивать из «Новая» сразу в «Закрыта»', () => {
    const res = canTransitionStatus('Новая', 'Закрыта', 'Operator')
    expect(res.ok).toBe(false)
    expect(res.error).toContain('Недопустимый переход')
  })

  it('запрещает любые переходы из финального статуса «Закрыта»', () => {
    const res = canTransitionStatus('Закрыта', 'В работе', 'Admin')
    expect(res.ok).toBe(false)
  })

  it('разрешает клиенту только закрыть решённую заявку или вернуть её в работу', () => {
    expect(canTransitionStatus('Решена', 'Закрыта', 'Client')).toEqual({ ok: true })
    expect(canTransitionStatus('Решена', 'В работе', 'Client')).toEqual({ ok: true })

    const forbidden = canTransitionStatus('Новая', 'В работе', 'Client')
    expect(forbidden.ok).toBe(false)
  })

  it('требует обязательную причину для статусов «Ожидание», «Решена» и «Закрыта»', () => {
    expect(STATUSES_REQUIRING_REASON).toContain('Ожидание')
    expect(STATUSES_REQUIRING_REASON).toContain('Решена')
    expect(STATUSES_REQUIRING_REASON).toContain('Закрыта')
    expect(STATUSES_REQUIRING_REASON).not.toContain('В работе')
  })
})

describe('Обработка ошибок API 401, 409 и 500 (Regression #6)', () => {
  it('корректно формирует сообщение при истечении сессии (HTTP 401)', () => {
    const msg = mapApiErrorMessage({ statusCode: 401 })
    expect(msg).toContain('401')
  })

  it('корректно формирует сообщение при конфликте данных (HTTP 409)', () => {
    const msg = mapApiErrorMessage({
      statusCode: 409,
      data: { statusMessage: 'Заявка изменена другим пользователем' }
    })
    expect(msg).toBe('Заявка изменена другим пользователем')
  })

  it('корректно формирует сообщение при внутренней ошибке сервера (HTTP 500)', () => {
    const msg = mapApiErrorMessage({ statusCode: 500 })
    expect(msg).toContain('500')
  })
})
