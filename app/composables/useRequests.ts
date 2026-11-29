import type {
  ApiRequestDTO,
  ApiUser,
  ApiCustomer,
  ApiCategory,
  NormalizedRequest,
  RequestsListResponse,
  RequestsQueryParams
} from '~/utils/types/api'
import type { RequestStatus, RequestPriority } from '#shared/types/workflow'

export function mapApiErrorMessage(err: unknown, fallback = 'Произошла ошибка сервера'): string {
  const e = err as { statusCode?: number; status?: number; data?: { statusMessage?: string } }
  const code = e?.statusCode ?? e?.status

  if (code === 401) {
    return 'Сессия истекла (HTTP 401). Выполните повторный вход.'
  }
  if (code === 409) {
    return e?.data?.statusMessage || 'Конфликт данных (HTTP 409). Обновите страницу и повторите.'
  }
  if (code === 500) {
    return 'Внутренняя ошибка сервера (HTTP 500). Повторите попытку позже.'
  }
  return e?.data?.statusMessage || fallback
}

export const useRequests = () => {
  const { user } = useAuth()

  const handleGlobalError = async (err: unknown) => {
    const e = err as { statusCode?: number; status?: number }
    if ((e?.statusCode ?? e?.status) === 401) {
      user.value = null
      await navigateTo('/login?expired=1')
    }
  }

  const { data: users } = useFetch<ApiUser[]>('/api/users', {
    key: 'api-users',
    default: () => []
  })

  const { data: customers } = useFetch<ApiCustomer[]>('/api/customers', {
    key: 'api-customers',
    default: () => []
  })

  const { data: categories } = useFetch<ApiCategory[]>('/api/categories', {
    key: 'api-categories',
    default: () => []
  })

  const normalizeRequest = (dto: ApiRequestDTO): NormalizedRequest => {
    const customer = customers.value.find((c) => c.id === dto.customerId)
    const category = categories.value.find((c) => c.id === dto.categoryId)
    const assignee = users.value.find((u) => u.id === dto.assigneeId)

    return {
      id: dto.id,
      number: dto.number,
      title: dto.title?.trim() || 'Без названия',
      isIncomplete: !dto.title?.trim(),
      description: dto.description?.trim() || 'Описание не указано.',
      client: customer ? customer.name : 'Клиент не указан',
      category: category ? category.name : 'Общие вопросы',
      assignee: assignee ? assignee.name : 'Не назначен',
      status: dto.status,
      priority: dto.priority,
      statusReason: dto.statusReason ?? null,
      createdAt: new Date(dto.createdAt).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
      }),
      dueDate: dto.dueDate,
      comments: dto.comments ?? [],
      timeline: dto.timeline ?? []
    }
  }

  // Защита от race condition при быстром поиске через AbortController (требование 3)
  const fetchRequestsList = (queryParams: ComputedRef<RequestsQueryParams>) => {
    let activeController: AbortController | null = null

    return useAsyncData<RequestsListResponse>(
      () => `requests-list-${JSON.stringify(queryParams.value)}`,
      async () => {
        if (activeController) {
          activeController.abort()
        }
        activeController = new AbortController()
        try {
          return await $fetch<RequestsListResponse>('/api/requests', {
            query: queryParams.value,
            signal: activeController.signal
          })
        } catch (err) {
          await handleGlobalError(err)
          throw err
        }
      },
      { watch: [queryParams] }
    )
  }

  const fetchRequestById = (id: ComputedRef<string>) => {
    return useAsyncData<ApiRequestDTO>(
      () => `request-detail-${id.value}`,
      async () => {
        try {
          return await $fetch<ApiRequestDTO>(`/api/requests/${id.value}`)
        } catch (err) {
          await handleGlobalError(err)
          throw err
        }
      },
      { watch: [id] }
    )
  }

  const createRequest = async (payload: {
    title: string
    description: string
    customerId?: number
    categoryId?: number
    priority: RequestPriority
  }) => {
    try {
      return await $fetch<ApiRequestDTO>('/api/requests', {
        method: 'POST',
        body: payload
      })
    } catch (err) {
      await handleGlobalError(err)
      throw err
    }
  }

  const patchRequest = async (
    id: number,
    payload: {
      status?: RequestStatus
      priority?: RequestPriority
      assigneeId?: number | null
      statusReason?: string
    }
  ) => {
    try {
      return await $fetch(`/api/requests/${id}`, {
        method: 'PATCH',
        body: payload
      })
    } catch (err) {
      await handleGlobalError(err)
      throw err
    }
  }

  const addComment = async (requestId: number, text: string) => {
    try {
      return await $fetch('/api/comments', {
        method: 'POST',
        body: { requestId, text }
      })
    } catch (err) {
      await handleGlobalError(err)
      throw err
    }
  }

  return {
    users,
    customers,
    categories,
    normalizeRequest,
    fetchRequestsList,
    fetchRequestById,
    createRequest,
    patchRequest,
    addComment
  }
}
