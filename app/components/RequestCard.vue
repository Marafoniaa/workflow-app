<script setup lang="ts">
import type { NormalizedRequest } from '~/utils/types/api'
import { usePreferencesStore } from '~/stores/preferences'

defineProps<{
  request: NormalizedRequest
}>()

const prefs = usePreferencesStore()
</script>

<template>
  <NuxtLink
    :to="`/requests/${request.id}`"
    class="req-card"
    :class="{ 'is-compact': prefs.density === 'compact' }"
  >
    <template v-if="prefs.density === 'compact'">
      <div class="compact-row">
        <span class="req-num">{{ request.number }}</span>
        <span class="compact-title">{{ request.title }}</span>
        <span class="compact-meta">{{ request.client }}</span>
        <span class="compact-meta">{{ request.assignee }}</span>
        <div class="compact-badges">
          <StatusBadge :status="request.status" />
          <PriorityBadge :priority="request.priority" />
        </div>
      </div>
    </template>

    <template v-else>
      <div class="req-main">
        <div class="req-top">
          <span class="req-num">{{ request.number }}</span>
          <span class="req-dot">·</span>
          <span class="req-client">{{ request.client }}</span>
          <span class="req-dot">·</span>
          <span class="req-cat">{{ request.category }}</span>
        </div>
        <h3 class="req-title">{{ request.title }}</h3>
        <div class="req-bottom">
          <span>Исполнитель: <strong>{{ request.assignee }}</strong></span>
          <span>Срок: {{ request.dueDate }}</span>
        </div>
      </div>

      <div class="req-side">
        <PriorityBadge :priority="request.priority" />
        <StatusBadge :status="request.status" />
      </div>
    </template>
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

.req-card.is-compact {
  padding: 10px 16px;
  border-radius: 8px;
}

.req-card:hover {
  border-color: var(--border-focus);
  transform: translateY(-1px);
}

.compact-row {
  width: 100%;
  display: grid;
  grid-template-columns: 64px 1.6fr 1fr 1fr auto;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}

.compact-title {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.compact-meta {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.compact-badges {
  display: flex;
  align-items: center;
  gap: 10px;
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

@media (max-width: 850px) {
  .compact-row {
    grid-template-columns: 60px 1fr auto;
  }
  .compact-meta {
    display: none;
  }
}

@media (max-width: 768px) {
  .req-card {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
