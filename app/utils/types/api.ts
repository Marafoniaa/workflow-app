import type { RequestStatus, RequestPriority, UserRole } from '#shared/types/workflow'
import type { RequestComment, RequestTimelineEvent } from '../types'

export interface ApiAttachment {
  id: number
  requestId: number
  fileName: string
  mimeType: string
  sizeBytes: number
  createdAt: string
}

export interface ApiRequestDTO {
  id: number
  number: string
  title: string
  description: string
  customerId: number | null
  categoryId: number | null
  authorId: number | null
  assigneeId: number | null
  status: RequestStatus
  priority: RequestPriority
  statusReason?: string | null
  isSlaOverdue?: boolean
  createdAt: string
  dueDate: string
  attachments?: ApiAttachment[]
  comments?: RequestComment[]
  timeline?: RequestTimelineEvent[]
}

export interface ApiUser {
  id: number
  name: string
  email: string
  role: UserRole
  isActive: boolean
  customerId: number | null
}

export interface ApiCustomer {
  id: number
  name: string
}

export interface ApiCategory {
  id: number
  name: string
}

export interface NormalizedRequest {
  id: number
  number: string
  title: string
  isIncomplete: boolean
  description: string
  client: string
  category: string
  assignee: string
  status: RequestStatus
  priority: RequestPriority
  statusReason: string | null
  isSlaOverdue: boolean
  createdAt: string
  dueDate: string
  attachments: ApiAttachment[]
  comments: RequestComment[]
  timeline: RequestTimelineEvent[]
}

export interface RequestsListResponse {
  items: ApiRequestDTO[]
  total: number
  page: number
  pageSize: number
  totalPages: number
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
}
