import type {
  ApiRequestDTO,
  RequestsListResponse,
  RequestsQueryParams
} from '~/utils/types/api'
import type { RequestStatus, RequestPriority } from '#shared/types/workflow'
import { useCustomersDomain } from '~/features/customers/customers.api'
import { useUsersDomain } from '~/features/users/users.api'
import { useCommentsDomain } from '~/features/comments/comments.api'
import { mapRequestDtoToModel } from '~/features/requests/requests.mapper'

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
  const { customers, categories, getCustomerName, getCategoryName } = useCustomersDomain()
  const { users, getUserName } = useUsersDomain()
  const { addComment: addCommentApi } = useCommentsDomain()

  const handleGlobalError = async (err: unknown) => {
    const e = err as { statusCode?: number; status?: number }
    if ((e?.statusCode ?? e?.status) === 401) {
      user.value = null
      await navigateTo('/login?expired=1')
    }
  }

  const normalizeRequest = (dto: ApiRequestDTO) =>
    mapRequestDtoToModel(dto, {
      getCustomerName,
      getCategoryName,
      getUserName
    })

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
      return await addCommentApi(requestId, text)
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
