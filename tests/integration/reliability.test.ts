import { describe, it, expect, vi } from 'vitest'

function createSingleFlightSubmitter<T>(fn: (arg: string) => Promise<T>) {
  let inFlight = false
  return async (arg: string): Promise<T | null> => {
    if (inFlight) return null
    inFlight = true
    try {
      return await fn(arg)
    } finally {
      inFlight = false
    }
  }
}

describe('Надёжность асинхронных операций (Integration + Regression)', () => {
  it('блокирует двойную отправку комментария при повторном клике (Regression #1)', async () => {
    let resolveServer!: (val: string) => void
    const serverCall = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveServer = resolve
        })
    )

    const submitComment = createSingleFlightSubmitter(serverCall)

    const firstAttempt = submitComment('Уточнение по заявке')
    const secondAttempt = await submitComment('Уточнение по заявке')

    expect(secondAttempt).toBeNull()
    expect(serverCall).toHaveBeenCalledTimes(1)

    resolveServer('created')
    expect(await firstAttempt).toBe('created')
  })

  it('отменяет устаревший поисковый запрос через AbortController и не перезаписывает новый ответ (Regression #2)', async () => {
    let latestResult = ''
    let activeController: AbortController | null = null

    const runSearch = async (query: string, delayMs: number) => {
      if (activeController) {
        activeController.abort()
      }
      const controller = new AbortController()
      activeController = controller

      return await new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          if (!controller.signal.aborted) {
            latestResult = `Результаты для: ${query}`
          }
          resolve()
        }, delayMs)

        controller.signal.addEventListener('abort', () => {
          clearTimeout(timer)
          resolve()
        })
      })
    }

    const slowFirstRequest = runSearch('C', 60)
    const fastSecondRequest = runSearch('CRM', 15)

    await Promise.all([slowFirstRequest, fastSecondRequest])

    // Устаревший ответ «C» не должен перезаписать более новый «CRM»
    expect(latestResult).toBe('Результаты для: CRM')
  })
})
