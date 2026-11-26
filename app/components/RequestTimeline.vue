<script setup lang="ts">
import type { RequestTimelineEvent } from '~/utils/types'

defineProps<{
  events: RequestTimelineEvent[]
}>()
</script>

<template>
  <div class="card timeline-card">
    <h3 class="block-title">История изменений</h3>
    <ul class="timeline-list">
      <li v-for="event in events" :key="event.id" class="timeline-item">
        <span class="timeline-dot" />
        <div class="timeline-content">
          <div class="timeline-text">{{ event.text }}</div>
          <div class="timeline-time">{{ event.time }}</div>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.block-title {
  font-size: 16px;
  margin-bottom: 16px;
}

.timeline-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-left: 2px solid var(--border-color);
  margin-left: 6px;
  padding-left: 16px;
}

.timeline-item {
  position: relative;
}

.timeline-dot {
  position: absolute;
  left: -22px;
  top: 5px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #8A6BFF;
}

.timeline-text {
  font-size: 14px;
}

.timeline-time {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 2px;
}
</style>
