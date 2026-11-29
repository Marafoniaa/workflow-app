export interface AppNotification {
  type: 'success' | 'error'
  text: string
}

export const useNotifications = () => {
  const banner = useState<AppNotification | null>('app-notification-banner', () => null)

  function notifySuccess(text: string) {
    banner.value = { type: 'success', text }
  }

  function notifyError(text: string) {
    banner.value = { type: 'error', text }
  }

  function clearNotification() {
    banner.value = null
  }

  return {
    banner,
    notifySuccess,
    notifyError,
    clearNotification
  }
}
