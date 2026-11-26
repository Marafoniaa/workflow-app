export type RequestStatus =
  | 'Новая'
  | 'Назначена'
  | 'В работе'
  | 'Ожидание'
  | 'Эскалирована'
  | 'Решена'
  | 'Закрыта'

export type RequestPriority =
  | 'Критический'
  | 'Высокий'
  | 'Обычный'
  | 'Низкий'

export interface RequestComment {
  id: string
  author: string
  role: string
  createdAt: string
  text: string
}

export interface RequestTimelineEvent {
  id: string
  time: string
  text: string
}

export interface SupportRequest {
  id: string
  number: string
  title: string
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
