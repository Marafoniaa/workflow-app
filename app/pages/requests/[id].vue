<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '#shared/types/workflow'
import { STATUSES_REQUIRING_REASON } from '#shared/utils/workflowRules'

const route = useRoute()
const id = computed(() => String(route.params.id))

const { user } = useAuth()
const { users, fetchRequestById, normalizeRequest, patchRequest, addComment } = useRequests()
const { data, pending, error, refresh } = await fetchRequestById(id)

const request = computed(() => (data.value ? normalizeRequest(data.value) : null))

const bannerError = ref('')
const bannerSuccess = ref('')

const pendingStatus = ref<RequestStatus | ''>('')
const statusReasonInput = ref('')

const commentSubmitting = ref(false)
const commentSuccess = ref(false)
const commentError = ref('')

const statuses: RequestStatus[] = [
  'Новая',
  'Назначена',
  'В работе',
  'Ожидание',
  'Эскалирована',
  'Решена',
  'Закрыта'
]

const priorities: RequestPriority[] = ['Критический', 'Высокий', 'Обычный', 'Низкий']

const staffUsers = computed(() => users.value.filter((u) => u.role !== 'Client'))

async function handleAssigneeChange(val: string) {
  if (!request.value) return
  bannerError.value = ''
  bannerSuccess.value = ''
  try {
    await patchRequest(request.value.id, {
      assigneeId: val ? Number(val) : null
    })
    bannerSuccess.value = 'Исполнитель обновлён'
    await refresh()
  } catch (err: any) {
    bannerError.value = err?.data?.statusMessage || 'Не удалось назначить исполнителя'
    await refresh()
  }
}

async function handlePriorityChange(newPriority: RequestPriority) {
  if (!request.value || request.value.priority === newPriority) return
  bannerError.value = ''
  bannerSuccess.value = ''
  try {
    await patchRequest(request.value.id, { priority: newPriority })
    bannerSuccess.value = `Приоритет изменён на «${newPriority}»`
    await refresh()
  } catch (err: any) {
    bannerError.value = err?.data?.statusMessage || 'Не удалось изменить приоритет'
  }
}

function onSelectStatus(newStatus: RequestStatus) {
  if (!request.value || request.value.status === newStatus) return
  bannerError.value = ''
  bannerSuccess.value = ''

  if (STATUSES_REQUIRING_REASON.includes(newStatus)) {
    pendingStatus.value = newStatus
    statusReasonInput.value = ''
  } else {
    pendingStatus.value = ''
    applyStatusChange(newStatus)
  }
}

async function applyStatusChange(targetStatus: RequestStatus, reason?: string) {
  if (!request.value) return
  bannerError.value = ''
  bannerSuccess.value = ''
  try {
    await patchRequest(request.value.id, {
      status: targetStatus,
      statusReason: reason
    })
    pendingStatus.value = ''
    statusReasonInput.value = ''
    bannerSuccess.value = `Статус изменён на «${targetStatus}»`
    await refresh()
  } catch (err: any) {
    bannerError.value = err?.data?.statusMessage || 'Недопустимый переход статуса'
    await refresh()
  }
}

async function handleCommentSubmit(text: string) {
  if (!request.value) return
  commentSubmitting.value = true
  commentSuccess.value = false
  commentError.value = ''
  try {
    await addComment(request.value.id, text)
    commentSuccess.value = true
    await refresh()
  } catch (err: any) {
    commentError.value = err?.data?.statusMessage || 'Не удалось отправить комментарий'
  } finally {
    commentSubmitting.value = false
  }
}
</script>

<template>
  <div class="detail-page">
    <div class="detail-top">
      <NuxtLink to="/requests" class="back-link">← К списку заявок</NuxtLink>
    </div>

    <div v-if="bannerError" class="card notice-banner notice-error">{{ bannerError }}</div>
    <div v-if="bannerSuccess" class="card notice-banner notice-success">{{ bannerSuccess }}</div>

    <div v-if="pending" class="card state-box">Загружаем заявку из базы данных...</div>

    <div v-else-if="error || !request" class="card state-box">
      <h2>{{ error?.statusCode === 403 ? 'Нет доступа к заявке (403)' : 'Заявка не найдена' }}</h2>
      <p>{{ (error?.data as { statusMessage?: string })?.statusMessage || 'Проверьте права доступа или номер заявки.' }}</p>
      <NuxtLink to="/requests" class="btn btn-primary">К списку заявок</NuxtLink>
    </div>

    <div v-else class="detail-grid">
      <div class="detail-main">
        <div class="card info-card">
          <div class="info-head">
            <span class="req-num">{{ request.number }}</span>
            <span class="created-at">Создана {{ request.createdAt }}</span>
            <StatusBadge :status="request.status"></StatusBadge>
            <PriorityBadge :priority="request.priority"></PriorityBadge>
          </div>

          <h1 class="detail-title">{{ request.title }}</h1>
          <p class="detail-desc">{{ request.description }}</p>

          <div v-if="request.statusReason" class="reason-box">
            <strong>Комментарий к статусу («{{ request.status }}»):</strong>
            <p>{{ request.statusReason }}</p>
          </div>

          <div class="meta-grid">
            <div class="meta-item">
              <span class="meta-label">Клиент</span>
              <span class="meta-val">{{ request.client }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Категория</span>
              <span class="meta-val">{{ request.category }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Исполнитель</span>
              <span class="meta-val">{{ request.assignee }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Срок решения</span>
              <span class="meta-val">{{ request.dueDate }}</span>
            </div>
          </div>
        </div>

        <RequestComments
          :comments="request.comments"
          :is-submitting="commentSubmitting"
          :submit-success="commentSuccess"
          :submit-error="commentError"
          @submit="handleCommentSubmit"
        ></RequestComments>
      </div>

      <aside class="detail-side">
        <div v-if="user?.role !== 'Client'" class="card controls-box">
          <div class="field">
            <label class="field-label" for="detail-assignee">Исполнитель</label>
            <select
              id="detail-assignee"
              :value="data?.assigneeId || ''"
              class="select"
              @change="handleAssigneeChange(($event.target as HTMLSelectElement).value)"
            >
              <option value="">Не назначен</option>
              <option v-for="u in staffUsers" :key="u.id" :value="u.id">
                {{ u.name }} ({{ u.role }}){{ !u.isActive ? ' [неактивен]' : '' }}
              </option>
            </select>
          </div>

          <div class="field">
            <label class="field-label" for="detail-priority">Приоритет</label>
            <select
              id="detail-priority"
              :value="request.priority"
              class="select"
              @change="handlePriorityChange(($event.target as HTMLSelectElement).value as RequestPriority)"
            >
              <option v-for="p in priorities" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label" for="detail-status">Статус</label>
            <select
              id="detail-status"
              :value="pendingStatus || request.status"
              class="select"
              @change="onSelectStatus(($event.target as HTMLSelectElement).value as RequestStatus)"
            >
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>

          <div v-if="pendingStatus" class="reason-form">
            <label class="field-label" for="status-reason">
              Причина / решение для статуса «{{ pendingStatus }}» *
            </label>
            <textarea
              id="status-reason"
              v-model="statusReasonInput"
              rows="3"
              class="textarea"
              placeholder="Опишите решение или причину ожидания..."
            ></textarea>
            <div class="reason-btns">
              <button
                type="button"
                class="btn btn-primary btn-sm"
                @click="applyStatusChange(pendingStatus as RequestStatus, statusReasonInput)"
              >
                Подтвердить
              </button>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                @click="pendingStatus = ''"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>

        <div v-else-if="request.status === 'Решена'" class="card controls-box">
          <p class="client-hint">Сотрудник отметил заявку как решённую. Вы можете закрыть обращение.</p>
          <button
            type="button"
            class="btn btn-primary"
            @click="applyStatusChange('Закрыта', 'Решение подтверждено клиентом')"
          >
            Подтвердить и закрыть
          </button>
        </div>

        <RequestTimeline :events="request.timeline"></RequestTimeline>
      </aside>
    </div>
  </div>   
</template>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.back-link {
  color: var(--text-secondary);
  font-size: 14px;
}

.notice-banner {
  padding: 14px 18px;
  font-size: 14px;
}

.notice-success {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.12);
  color: #86EFAC;
}

.notice-error {
  border-color: var(--danger);
  background: rgba(255, 92, 124, 0.14);
  color: #FF8FA3;
}

.state-box {
  text-align: center;
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 20px;
  align-items: start;
}

.detail-main, .detail-side {
  display: flex;
  flex-direction: column;
gap: 20px;
}
.info-head {
display: flex;
align-items: center;
flex-wrap: wrap;
gap: 12px;
margin-bottom: 14px;
}
.req-num {
color: #B49EFF;
font-weight: 700;
}
.created-at {
font-size: 13px;
color: var(--text-secondary);
}
.detail-title {
font-size: 24px;
margin-bottom: 12px;
}
.detail-desc {
color: var(--text-secondary);
font-size: 15px;
margin-bottom: 20px;
}
.reason-box {
background: rgba(123, 92, 255, 0.12);
border: 1px solid rgba(123, 92, 255, 0.35);
border-radius: 8px;
padding: 12px 14px;
margin-bottom: 20px;
font-size: 13px;
}
.reason-box p {
margin-top: 4px;
color: var(--text-secondary);
}
.meta-grid {
display: grid;
grid-template-columns: repeat(2, 1fr);
gap: 16px;
padding-top: 20px;
border-top: 1px solid var(--border-color);
}
.meta-item {
display: flex;
flex-direction: column;
gap: 4px;
}
.meta-label {
font-size: 12px;
color: var(--text-secondary);
}
.meta-val {
font-size: 14px;
font-weight: 500;
}
.controls-box {
display: flex;
flex-direction: column;
gap: 14px;
}
.reason-form {
display: flex;
flex-direction: column;
gap: 10px;
padding-top: 12px;
border-top: 1px solid var(--border-color);
}
.reason-btns {
display: flex;
gap: 8px;
}
.client-hint {
font-size: 13px;
color: var(--text-secondary);
}
@media (max-width: 850px) {
.detail-grid {
grid-template-columns: 1fr;
}
}
</style>