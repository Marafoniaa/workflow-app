import { defineStore } from 'pinia'
import type { RequestStatus, RequestPriority } from '~/utils/types'

export interface LastChangeSnapshot {
  requestId: string
  field: 'status' | 'priority'
  previousValue: RequestStatus | RequestPriority
  newValue: RequestStatus | RequestPriority
}

export interface UiNotice {
  type: 'success' | 'error' | 'info'
  title: string
  description?: string
  canUndo?: boolean
  canReload?: boolean
  requestId?: string
}

export const useRequestUiStore = defineStore('requestUi', () => {
  const notice = ref<UiNotice | null>(null)
  const lastChange = ref<LastChangeSnapshot | null>(null)

  function showSuccessWithUndo(snapshot: LastChangeSnapshot, label: string) {
    lastChange.value = snapshot
    notice.value = {
      type: 'success',
      title: label,
      canUndo: true,
      requestId: snapshot.requestId
    }
  }

  function showSuccess(title: string) {
    notice.value = {
      type: 'success',
      title
    }
  }

  function showRollbackError(statusCode: number | undefined, requestId: string) {
    const isConflict = statusCode === 409
    notice.value = {
      type: 'error',
      title: 'Изменение не сохранено',
      description: isConflict
        ? 'Заявка была изменена другим сотрудником (HTTP 409). Предыдущее значение восстановлено. Обновите данные и попробуйте снова.'
        : 'Сервер вернул ошибку (HTTP 500). Предыдущее значение восстановлено.',
      canReload: true,
      requestId
    }
  }

  function clearNotice() {
    notice.value = null
  }

  function clearUndo() {
    lastChange.value = null
    if (notice.value?.canUndo) {
      notice.value = null
    }
  }

  return {
    notice,
    lastChange,
    showSuccessWithUndo,
    showSuccess,
    showRollbackError,
    clearNotice,
    clearUndo
  }
})
