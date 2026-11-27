<script setup lang="ts">
import type { NormalizedRequest } from '~/utils/types/api'

defineProps<{
  request: NormalizedRequest
}>()
</script>

<template>
  <NuxtLink :to="`/requests/${request.id}`" class="req-card" :class="{ 'is-incomplete': request.isIncomplete }">
    <div class="req-main">
      <div class="req-top">
        <span class="req-num">{{ request.number }}</span>
        <span class="req-dot">·</span>
        <span class="req-client" :class="{ 'muted-text': request.client === 'Клиент не указан' }">
          {{ request.client }}
        </span>
        <span class="req-dot">·</span>
        <span class="req-cat">{{ request.category }}</span>
      </div>
      <h3 class="req-title" :class="{ 'muted-text': request.title === 'Без названия' }">
        {{ request.title }}
      </h3>
      <div class="req-bottom">
        <span>Исполнитель: <strong>{{ request.assignee }}</strong></span>
        <span>Срок: {{ request.dueDate }}</span>
      </div>
    </div>

    <div class="req-side">
      <PriorityBadge :priority="request.priority" />
      <StatusBadge :status="request.status" />
    </div>
  </NuxtLink>
</template>

<style scoped>
.req-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  background-color: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 18px 20px;
  transition: border-color 0.2s, transform 0.15s;
}

.req-card:hover {
  border-color: var(--border-focus);
  transform: translateY(-1px);
}

.req-card:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

.req-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.req-num {
  color: #B49EFF;
  font-weight: 600;
}

.req-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.muted-text {
  color: var(--text-secondary);
  font-style: italic;
}

.req-bottom {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.req-bottom strong {
  color: var(--text-primary);
  font-weight: 500;
}

.req-side {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .req-card {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
