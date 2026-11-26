import { mockRequests } from '~/utils/mockRequests'
import type { SupportRequest, RequestStatus, RequestPriority } from '~/utils/types'

export const useRequests = () => {
  const requests = useState<SupportRequest[]>('workflow-requests', () =>
    structuredClone(mockRequests)
  )

  const getById = (id: string) => {
    return computed(() => requests.value.find((item) => item.id === id))
  }

  const addRequest = (payload: {
    title: string
    description: string
    client: string
    category: string
    priority: RequestPriority
  }) => {
    const nextNum = 1043 + requests.value.length - 12
    const newReq: SupportRequest = {
      id: String(nextNum),
      number: `#${nextNum}`,
      title: payload.title,
      description: payload.description,
      client: payload.client || 'АО «Вектор»',
      category: payload.category || 'Общие вопросы',
      assignee: 'Не назначен',
      status: 'Новая',
      priority: payload.priority,
      createdAt: 'Только что',
      dueDate: 'Завтра, 18:00',
      comments: [],
      timeline: [
        { id: `t-${Date.now()}`, time: 'Сейчас', text: 'Брунгильда Б. создала заявку' }
      ]
    }
    requests.value.unshift(newReq)
    return newReq
  }

  const updateStatus = (id: string, status: RequestStatus) => {
    const target = requests.value.find((r) => r.id === id)
    if (!target || target.status === status) return
    target.status = status
    target.timeline.push({
      id: `t-${Date.now()}`,
      time: 'Сейчас',
      text: `Статус изменён на «${status}»`
    })
  }

  const addComment = (id: string, text: string) => {
    const target = requests.value.find((r) => r.id === id)
    if (!target || !text.trim()) return
    target.comments.push({
      id: `c-${Date.now()}`,
      author: 'Брунгильда Б.',
      role: 'Сотрудник поддержки',
      createdAt: 'Сейчас',
      text: text.trim()
    })
    target.timeline.push({
      id: `t-${Date.now() + 1}`,
      time: 'Сейчас',
      text: 'Брунгильда Б. оставила комментарий'
    })
  }

  return {
    requests,
    getById,
    addRequest,
    updateStatus,
    addComment
  }
}
