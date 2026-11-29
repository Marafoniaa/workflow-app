import { describe, it, expect } from 'vitest'
import {
  validateAttachmentsSelection,
  canTransitionStatus,
  STATUSES_REQUIRING_REASON
} from '../../shared/utils/workflowRules'

describe('Функциональность Задания №8: SLA, эскалация и вложения', () => {
  it('требует обязательную причину при эскалации заявки', () => {
    expect(STATUSES_REQUIRING_REASON).toContain('Эскалирована')
    expect(canTransitionStatus('В работе', 'Эскалирована', 'Operator')).toEqual({ ok: true })
  })

  it('разрешает загрузку валидных файлов PNG, JPG и PDF до 10 МБ', () => {
    const res = validateAttachmentsSelection(
      [
        { name: 'screen.png', type: 'image/png', size: 500_000 },
        { name: 'report.pdf', type: 'application/pdf', size: 2_000_000 }
      ],
      1
    )
    expect(res).toEqual({ ok: true })
  })

  it('отклоняет неподдерживаемые форматы файлов (например, .exe или .zip)', () => {
    const res = validateAttachmentsSelection(
      [{ name: 'archive.zip', type: 'application/zip', size: 1024 }],
      0
    )
    expect(res.ok).toBe(false)
    expect(res.error).toContain('PNG, JPG и PDF')
  })

  it('отклоняет файлы размером более 10 МБ', () => {
    const res = validateAttachmentsSelection(
      [{ name: 'huge.pdf', type: 'application/pdf', size: 11 * 1024 * 1024 }],
      0
    )
    expect(res.ok).toBe(false)
    expect(res.error).toContain('10 МБ')
  })

  it('запрещает прикреплять более 5 файлов к одной заявке', () => {
    const res = validateAttachmentsSelection(
      [{ name: 'sixth.png', type: 'image/png', size: 1024 }],
      5
    )
    expect(res.ok).toBe(false)
    expect(res.error).toContain('до 5 файлов')
  })
})