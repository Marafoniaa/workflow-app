export type UserRole = 'Client' | 'Operator' | 'Agent' | 'Admin'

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

export interface SessionUser {
  id: number
  name: string
  email: string
  role: UserRole
  isActive: boolean
  customerId: number | null
}
