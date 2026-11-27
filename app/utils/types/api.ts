import type { RequestStatus, RequestPriority, RequestComment, RequestTimelineEvent } from '../types'

export interface ApiRequestDTO {
  id: string
  number: string
  title?: string | null
  description?: string | null
  customerId?: string | null
  categoryId?: string | null
  assigneeId?: string | null
  status: RequestStatus
  priority: RequestPriority
  createdAt: string
  createdTimestamp: number
  dueDate: string
  comments?: RequestComment[]
  timeline?: RequestTimelineEvent[]
}

export interface ApiUser {
  id: string
  name: string
  role: string
}

export interface ApiCustomer {
  id: string
  name: string
}

export interface ApiCategory {
  id: string
  name: string
}

export interface NormalizedRequest {
  id: string
  number: string
  title: string
  isIncomplete: boolean // флаг, если на бэкенде отсутствовали обязательные данные (2.06)
  description: string
  client: string
  category: string
  assignee: string
  status: RequestStatus
  priority: RequestPriority
  createdAt: string
  dueDate: string
  comments: RequestComment[]
  timeline: RequestTimelineEvent[]
}

export interface RequestsListResponse {
  items: ApiRequestDTO[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  hasIncompleteData: boolean
  stats: {
    newCount: number
    inProgressCount: number
    waitingCount: number
    resolvedCount: number
  }
}

export interface RequestsQueryParams {
  search?: string
  status?: string
  priority?: string
  assignee?: string
  sort?: 'newest' | 'oldest'
  page?: number
  simulateError?: '429' | '500' | ''
}
