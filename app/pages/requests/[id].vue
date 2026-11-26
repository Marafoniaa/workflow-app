<script setup lang="ts">
import type { RequestStatus } from '~/utils/types'

const route = useRoute()
const id = computed(() => String(route.params.id))

const { getById, updateStatus, addComment } = useRequests()
const request = getById(id.value)

const statuses: RequestStatus[] = [
  'Новая',
  'Назначена',
  'В работе',
  'Ожидание',
  'Эскалирована',
  'Решена',
  'Закрыта'
]
</script>

<template>
  <div v-if="!request" class="card not-found">
    <h2>Заявка не найдена</h2>
    <p>Возможно, она была удалена или указан неверный номер.</p>
    <NuxtLink to="/requests" class="btn btn-primary">← Вернуться к списку</NuxtLink>
  </div>

  <div v-else class="detail-page">
    <div class="detail-top">
      <NuxtLink to="/requests" class="back-link">← Назад к заявкам</NuxtLink>
    </div>

    <div class="detail-grid">
      <div class="detail-main">
        <div class="card info-card">
          <div class="info-head">
            <span class="req-num">{{ request.number }}</span>
            <PriorityBadge :priority="request.priority" />
            <StatusBadge :status="request.status" />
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
              <span class="meta-label">Срок выполнения</span>
              <span class="meta-val">{{ request.dueDate }}</span>
            </div>
          </div>
        </div>

        <RequestComments
          :comments="request.comments"
          @submit="(text) => addComment(request!.id, text)"
        />
      </div>

      <aside class="detail-side">
        <div class="card status-box">
          <label class="field-label" for="detail-status">Изменить статус</label>
          <select
            id="detail-status"
            :value="request.status"
            class="select"
            @change="updateStatus(request!.id, ($event.target as HTMLSelectElement).value as RequestStatus)"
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
.not-found {
  text-align: center;
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.detail-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.back-link {
  color: var(--text-secondary);
  font-size: 14px;
}

.back-link:hover {
  color: #fff;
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
  margin-bottom: 12px;
}

.req-num {
  color: #B49EFF;
  font-weight: 700;
  font-size: 16px;
}

.detail-title {
  font-size: 24px;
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
