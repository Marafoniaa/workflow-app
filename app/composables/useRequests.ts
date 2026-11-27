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

export const useRequests = () => {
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

  const fetchRequestsList = (queryParams: ComputedRef<RequestsQueryParams>) => {
    return useFetch<RequestsListResponse>('/api/requests', {
      query: queryParams,
      watch: [queryParams]
    })
  }

  const fetchRequestById = (id: ComputedRef<string>) => {
    return useFetch<ApiRequestDTO>(() => `/api/requests/${id.value}`, {
      watch: [id]
    })
  }

  const createRequest = async (payload: {
    title: string
    description: string
    customerId?: number
    categoryId?: number
    priority: RequestPriority
  }) => {
    return await $fetch<ApiRequestDTO>('/api/requests', {
      method: 'POST',
      body: payload
    })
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
    return await $fetch(`/api/requests/${id}`, {
      method: 'PATCH',
      body: payload
    })
  }

  const addComment = async (requestId: number, text: string) => {
    return await $fetch('/api/comments', {
      method: 'POST',
      body: { requestId, text }
    })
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
