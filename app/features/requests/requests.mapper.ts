import type { ApiRequestDTO, NormalizedRequest } from '~/utils/types/api'

export function mapRequestDtoToModel(
  dto: ApiRequestDTO,
  resolvers: {
    getCustomerName: (id: number | null) => string
    getCategoryName: (id: number | null) => string
    getUserName: (id: number | null) => string
  }
): NormalizedRequest {
  return {
    id: dto.id,
    number: dto.number,
    title: dto.title?.trim() || 'Без названия',
    isIncomplete: !dto.title?.trim(),
    description: dto.description?.trim() || 'Описание не указано.',
    client: resolvers.getCustomerName(dto.customerId),
    category: resolvers.getCategoryName(dto.categoryId),
    assignee: resolvers.getUserName(dto.assigneeId),
    status: dto.status,
    priority: dto.priority,
    statusReason: dto.statusReason ?? null,
    isSlaOverdue: Boolean(dto.isSlaOverdue),
    createdAt: new Date(dto.createdAt).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    }),
    dueDate: dto.dueDate,
    attachments: dto.attachments ?? [],
    comments: dto.comments ?? [],
    timeline: dto.timeline ?? []
  }
}
