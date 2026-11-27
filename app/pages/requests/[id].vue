<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '~/utils/types'
import { useRequestUiStore } from '~/stores/requestUi'

const route = useRoute()
const id = computed(() => String(route.params.id))
const simulateLoadError = ref<'429' | '500' | ''>('')
const simulateLoadErrorComputed = computed(() => simulateLoadError.value)

const nextSaveError = ref<'409' | '500' | ''>('')

const uiStore = useRequestUiStore()
const { users, fetchRequestById, normalizeRequest, patchRequest } = useRequests()
const { data, pending, error, refresh } = await fetchRequestById(id, simulateLoadErrorComputed)

const request = computed(() => (data.value ? normalizeRequest(data.value) : null))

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

const priorities: RequestPriority[] = [
  'Критический',
  'Высокий',
  'Обычный',
  'Низкий'
]

async function handlePriorityChange(newPriority: RequestPriority) {
  if (!data.value || data.value.priority === newPriority) return
  const prevPriority = data.value.priority

  data.value.priority = newPriority

  try {
    const errToSimulate = nextSaveError.value
    nextSaveError.value = ''
    const updated = await patchRequest(data.value.id, {
      priority: newPriority,
      simulateError: errToSimulate
    })
    data.value = updated
    uiStore.showSuccessWithUndo(
      {
        requestId: data.value.id,
        field: 'priority',
        previousValue: prevPriority,
        newValue: newPriority
      },
      `Приоритет изменён на «${newPriority}»`
    )
  } catch (err: any) {
    if (data.value) data.value.priority = prevPriority
    uiStore.showRollbackError(err?.statusCode, id.value)
  }
}

async function handleStatusChange(newStatus: RequestStatus) {
  if (!data.value || data.value.status === newStatus) return
  const prevStatus = data.value.status

  data.value.status = newStatus

  try {
    const errToSimulate = nextSaveError.value
    nextSaveError.value = ''
    const updated = await patchRequest(data.value.id, {
      status: newStatus,
      simulateError: errToSimulate
    })
    data.value = updated
    uiStore.showSuccessWithUndo(
      {
        requestId: data.value.id,
        field: 'status',
        previousValue: prevStatus,
        newValue: newStatus
      },
      `Статус изменён на «${newStatus}»`
    )
  } catch (err: any) {
    if (data.value) data.value.status = prevStatus
    uiStore.showRollbackError(err?.statusCode, id.value)
  }
}

async function handleAssigneeChange(newAssigneeId: string) {
  if (!data.value) return
  try {
    const updated = await patchRequest(data.value.id, {
      assigneeId: newAssigneeId || null
    })
    data.value = updated
    uiStore.showSuccess('Исполнитель обновлён')
  } catch (err: any) {
    uiStore.showRollbackError(err?.statusCode, id.value)
  }
}

async function handleUndo() {
  const snap = uiStore.lastChange
  if (!snap || !data.value || snap.requestId !== data.value.id) return

  uiStore.clearUndo()
  if (snap.field === 'priority') {
    await handlePriorityChange(snap.previousValue as RequestPriority)
  } else {
    await handleStatusChange(snap.previousValue as RequestStatus)
  }
  uiStore.showSuccess('Изменение отменено')
}

async function handleCommentSubmit(text: string) {
  if (!data.value) return
  commentSubmitting.value = true
  commentSuccess.value = false
  commentError.value = ''

  try {
    const errToSimulate = nextSaveError.value
    nextSaveError.value = ''
    const updated = await patchRequest(data.value.id, {
      commentText: text,
      simulateError: errToSimulate
    })
    data.value = updated
    commentSuccess.value = true
  } catch {
    commentError.value = 'Проверьте соединение или нажмите «Повторить отправку».'
  } finally {
    commentSubmitting.value = false
  }
}

function reloadRequest() {
  simulateLoadError.value = ''
  uiStore.clearNotice()
  refresh()
}

onUnmounted(() => {
  uiStore.clearNotice()
})
</script>

<template>
  <div class="detail-page">
    <div class="detail-top">
      <NuxtLink to="/requests" class="back-link">← К списку заявок</NuxtLink>

      <div class="test-btns">
        <button
          type="button"
          class="btn btn-sm"
          :class="nextSaveError === '409' ? 'btn-primary' : 'btn-secondary'"
          @click="nextSaveError = nextSaveError === '409' ? '' : '409'"
        >
          {{ nextSaveError === '409' ? 'Конфликт 409: ВКЛ' : 'Тест конфликта 409' }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :class="nextSaveError === '500' ? 'btn-primary' : 'btn-secondary'"
          @click="nextSaveError = nextSaveError === '500' ? '' : '500'"
        >
          {{ nextSaveError === '500' ? 'Ошибка 500: ВКЛ' : 'Тест ошибки 500' }}
        </button>
      </div>
    </div>

    <div
      v-if="uiStore.notice"
      class="card notice-banner"
      :class="uiStore.notice.type === 'error' ? 'notice-error' : 'notice-success'"
    >
      <div>
        <strong>{{ uiStore.notice.title }}</strong>
        <p v-if="uiStore.notice.description" class="notice-desc">
          {{ uiStore.notice.description }}
        </p>
      </div>

      <div class="notice-actions">
        <button
          v-if="uiStore.notice.canUndo"
          type="button"
          class="btn btn-secondary btn-sm"
          @click="handleUndo"
        >
          Отменить изменение
        </button>
        <button
          v-if="uiStore.notice.canReload"
          type="button"
          class="btn btn-primary btn-sm"
          @click="reloadRequest"
        >
          Обновить заявку
        </button>
        <button
          type="button"
          class="close-notice"
          aria-label="Закрыть уведомление"
          @click="uiStore.clearNotice()"
        >
          ✕
        </button>
      </div>
    </div>

    <div v-if="pending" class="loading-wrap">
      <p class="loading-label">Загружаем заявку...</p>
      <div class="detail-grid">
        <div class="detail-main">
          <div class="skeleton-box" style="height: 180px;" />
          <div class="skeleton-box" style="height: 260px;" />
        </div>
        <div class="detail-side">
          <div class="skeleton-box" style="height: 360px;" />
        </div>
      </div>
    </div>

    <div v-else-if="error || !request" class="card state-box">
      <h2>Не удалось загрузить заявку</h2>
      <p>Проверьте соединение и повторите загрузку.</p>
      <button type="button" class="btn btn-primary" @click="reloadRequest">
        Повторить загрузку
      </button>
    </div>

    <div v-else class="detail-grid">
      <div class="detail-main">
        <div class="card info-card">
          <div class="info-head">
            <span class="req-num">{{ request.number }}</span>
            <span class="created-at">Создана {{ request.createdAt }}</span>
            <StatusBadge :status="request.status" />
            <PriorityBadge :priority="request.priority" />
          </div>

          <h1 class="detail-title">{{ request.title }}</h1>
          <p class="detail-desc">{{ request.description }}</p>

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
        />
      </div>

      <aside class="detail-side">
        <div class="card controls-box">
          <div class="field">
            <label class="field-label" for="detail-assignee">Исполнитель</label>
            <select
              id="detail-assignee"
              :value="data?.assigneeId || ''"
              class="select"
              @change="handleAssigneeChange(($event.target as HTMLSelectElement).value)"
            >
              <option value="">Не назначен</option>
              <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label" for="detail-priority">Приоритет (Optimistic)</label>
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
              :value="request.status"
              class="select"
              @change="handleStatusChange(($event.target as HTMLSelectElement).value as RequestStatus)"
            >
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
        </div>

        <RequestTimeline :events="request.timeline" />
      </aside>
    </div>
  </div>
</template>
.detail-page {
display: flex;
flex-direction: column;
gap: 20px;
}
.detail-top {
display: flex;
justify-content: space-between;
align-items: center;
gap: 12px;
flex-wrap: wrap;
}
.test-btns {
display: flex;
gap: 8px;
flex-wrap: wrap;
}
.back-link {
color: var(--text-secondary);
font-size: 14px;
}
.back-link:hover {
color: #fff;
}
.notice-banner {
display: flex;
justify-content: space-between;
align-items: center;
gap: 16px;
padding: 14px 18px;
flex-wrap: wrap;
}
.notice-success {
border-color: rgba(34, 197, 94, 0.45);
background: rgba(34, 197, 94, 0.12);
}
.notice-error {
border-color: var(--danger);
background: rgba(255, 92, 124, 0.14);
}
.notice-desc {
font-size: 13px;
color: var(--text-secondary);
margin-top: 4px;
}
.notice-actions {
display: flex;
align-items: center;
gap: 10px;
}
.close-notice {
background: transparent;
border: none;
color: var(--text-secondary);
cursor: pointer;
font-size: 16px;
padding: 4px;
}
.loading-label {
color: var(--text-secondary);
font-size: 14px;
margin-bottom: 14px;
}
.skeleton-box {
border-radius: 12px;
background: linear-gradient(90deg, var(--bg-card) 25%, #2B2459 50%, var(--bg-card) 75%);
background-size: 200% 100%;
animation: pulse 1.3s infinite linear;
}
@keyframes pulse {
0% { background-position: 200% 0; }
100% { background-position: -200% 0; }
}
.state-box {
text-align: center;
padding: 56px 24px;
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
min-width: 0;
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
font-size: 15px;
}
.created-at {
font-size: 13px;
color: var(--text-secondary);
}
.detail-title {
font-size: 24px;
line-height: 1.3;
margin-bottom: 12px;
}
.detail-desc {
color: var(--text-secondary);
font-size: 15px;
margin-bottom: 24px;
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
@media (max-width: 850px) {
.detail-grid {
grid-template-columns: 1fr;
}
}
@media (max-width: 500px) {
.meta-grid {
grid-template-columns: 1fr;
}
}
