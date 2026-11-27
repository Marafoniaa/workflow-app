import type {
  ApiRequestDTO,
  ApiUser,
  ApiCustomer,
  ApiCategory,
  NormalizedRequest,
  RequestsListResponse,
  RequestsQueryParams
} from '~/utils/types/api'
import type { RequestStatus, RequestPriority } from '~/utils/types'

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

    const hasTitle = Boolean(dto.title && dto.title.trim())
    const hasCustomer = Boolean(customer)

    return {
      id: dto.id,
      number: dto.number,
      title: hasTitle ? dto.title!.trim() : 'Без названия',
      isIncomplete: !hasTitle || !hasCustomer,
      description: dto.description?.trim() || 'Описание не указано.',
      client: customer ? customer.name : 'Клиент не указан',
      category: category ? category.name : 'Общие вопросы',
      assignee: assignee ? assignee.name : 'Не назначен',
      status: dto.status,
      priority: dto.priority,
      createdAt: dto.createdAt,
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

  const fetchRequestById = (id: ComputedRef<string>, simulateError?: ComputedRef<string>) => {
    return useFetch<ApiRequestDTO>(() => `/api/requests/${id.value}`, {
      query: computed(() => (simulateError?.value ? { simulateError: simulateError.value } : {})),
      watch: [id, ...(simulateError ? [simulateError] : [])]
    })
  }

  const createRequest = async (payload: {
    title: string
    description: string
    customerId: string
    categoryId: string
    priority: RequestPriority
  }) => {
    return await $fetch<ApiRequestDTO>('/api/requests', {
      method: 'POST',
      body: payload
    })
  }

  const patchRequest = async (
    id: string,
    payload: {
      status?: RequestStatus
      priority?: RequestPriority
      assigneeId?: string | null
      commentText?: string
      simulateError?: '409' | '500' | ''
    }
  ) => {
    return await $fetch<ApiRequestDTO>(`/api/requests/${id}`, {
      method: 'PATCH',
      body: payload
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
    patchRequest
  }
}
