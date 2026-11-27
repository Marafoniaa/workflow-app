<script setup lang="ts">
import type { RequestStatus } from '~/utils/types'

const route = useRoute()
const id = computed(() => String(route.params.id))
const simulateError = ref<'429' | '500' | ''>('')
const simulateErrorComputed = computed(() => simulateError.value)

const { fetchRequestById, normalizeRequest, patchRequest } = useRequests()
const { data, pending, error, refresh } = await fetchRequestById(id, simulateErrorComputed)

const request = computed(() => (data.value ? normalizeRequest(data.value) : null))

const statuses: RequestStatus[] = [
  'Новая',
  'Назначена',
  'В работе',
  'Ожидание',
  'Эскалирована',
  'Решена',
  'Закрыта'
]

async function handleStatusChange(newStatus: RequestStatus) {
  if (!request.value) return
  await patchRequest(request.value.id, { status: newStatus })
  await refresh()
}

async function handleCommentSubmit(text: string) {
  if (!request.value) return
  await patchRequest(request.value.id, { commentText: text })
  await refresh()
}

function retryLoad() {
  simulateError.value = ''
  refresh()
}
</script>

<template>
  <div class="detail-page">
    <div class="detail-top">
      <NuxtLink to="/requests" class="back-link">← К списку заявок</NuxtLink>

      <div class="test-btns">
        <button type="button" class="btn btn-secondary btn-sm" @click="simulateError = '500'">
          Тест ошибки карточки
        </button>
      </div>
    </div>

    <!-- Состояние Loading (макет 2.07) -->
    <div v-if="pending" class="loading-wrap">
      <p class="loading-label">Загружаем заявку...</p>
      <div class="detail-grid">
        <div class="detail-main">
          <div class="skeleton-box" style="height: 180px;" />
          <div class="skeleton-box" style="height: 260px;" />
          <div class="skeleton-box" style="height: 140px;" />
        </div>
        <div class="detail-side">
          <div class="skeleton-box" style="height: 360px;" />
        </div>
      </div>
    </div>

    <!-- Состояние Error (макет 2.08) -->
    <div v-else-if="error || !request" class="card state-box">
      <h2>Не удалось загрузить заявку</h2>
      <p>Проверьте соединение и повторите загрузку.</p>
      <button type="button" class="btn btn-primary" @click="retryLoad">
        Повторить загрузку
      </button>
    </div>

    <!-- Карточка заявки (макет 2.05 с защитой длинных строк) -->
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
              <span class="meta-val break-words">{{ request.assignee }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Срок решения</span>
              <span class="meta-val">{{ request.dueDate }}</span>
            </div>
          </div>
        </div>

        <RequestComments
          :comments="request.comments"
          @submit="handleCommentSubmit"
        />
      </div>

      <aside class="detail-side">
        <div class="card status-box">
          <label class="field-label" for="detail-status">Изменить статус</label>
          <select
            id="detail-status"
            :value="request.status"
            class="select"
            @change="handleStatusChange(($event.target as HTMLSelectElement).value as RequestStatus)"
          >
            <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>

        <RequestTimeline :events="request.timeline" />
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

.detail-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.back-link {
  color: var(--text-secondary);
  font-size: 14px;
}

.back-link:hover {
  color: #fff;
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

.state-box p {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 6px;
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
  overflow-wrap: break-word;
  word-break: break-word;
}

.detail-desc {
  color: var(--text-secondary);
  font-size: 15px;
  margin-bottom: 24px;
  overflow-wrap: break-word;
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
  min-width: 0;
}

.meta-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.meta-val {
  font-size: 14px;
  font-weight: 500;
}

.break-words {
  overflow-wrap: break-word;
  word-break: break-word;
}

.status-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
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
</style>
